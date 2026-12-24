---
title: 自宅 Kubernetes の ingress-nginx を Gateway API へ移行
description: 自宅 Kubernetes の ingress-nginx を Envoy Gateway に置き換え、既存の5経路と LAN・Tailscale の接続先を引き継ぎました。
date: 2026-12-25
---

自宅 Kubernetes では、Web ダッシュボードや監視サービスへの入口に ingress-nginx を使っていました。
LAN と Tailscale から同じ5経路を利用できる構成です。
今回は、LAN と Tailscale から各サービスへのルーティングを Envoy Gateway に移し、従来の LAN IP と Tailscale 名を引き継ぎました。

## 移行の背景

[公式ブログ](https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/)でのアナウンスの通り、ingress-nginx は 2026/03 にメンテナンスが終了しています。

Kubernetes の Ingress API 自体は引き続き利用できますが、機能追加は凍結されています。
Gateway API は Ingress API の後継として位置づけられているため、自宅クラスタも Gateway API へ移行しました。

Gateway API は、入口の設定とサービスごとの転送ルールが分かれているため、各リソースの役割がわかりやすいです。
従来は、各`Ingress`にホスト名やパスと転送先を記述し、`ingressClassName`で処理するクラスを指定していました。
Gateway API では、`GatewayClass`がコントローラーを指定し、`Gateway`がポートや TLS などのリスナーを定義します。
各`HTTPRoute`は転送条件と転送先を持ち、`parentRefs`で利用する Gateway を指定します。

## 移行計画

切り替えの対象は、旧 ingress-nginx の入口を共有していた次の5経路です。

| パス             | サービス           |
| ---------------- | ------------------ |
| `/`              | Web ダッシュボード |
| `/grafana/`      | Grafana            |
| `/prometheus/`   | Prometheus         |
| `/alertmanager/` | Alertmanager       |
| `/pushgateway/`  | Pushgateway        |

パスと転送先の Service はそのまま、ルールを`Ingress`から`HTTPRoute`に移します。
一時 IP で5経路を確認できたら、Envoy が従来の LAN IP と Tailscale 名を引き継ぐ方針です。

Grafana の経路を例にすると、リソースの参照関係は次のように変わります。

**移行前の Ingress**

```text
Ingress (/grafana/)
├─ ingressClassName → IngressClass (nginx)
│                     └─ controller → ingress-nginx
└─ backend          → Service (Grafana)
```

**移行後の Gateway API**

```text
HTTPRoute (/grafana/)
├─ parentRefs  → Gateway (HTTP リスナー)
│                └─ gatewayClassName → GatewayClass (envoy)
│                                      └─ controllerName → Envoy Gateway
└─ backendRefs → Service (Grafana)
```

## 切り替えと後片付け

1. **並行稼働で確認**。旧 ingress-nginx を残したまま、Envoy の LoadBalancer Service に一時 IP を割り当てました。
   一時 IP で5経路と監視サービスの配下のパスが応答することを確認しました。
   Gateway の`Programmed`と各`HTTPRoute`の`Accepted`、`ResolvedRefs`も`True`でした。
2. **接続先の引き継ぎ**。旧 LoadBalancer Service を削除し、Tailscale の旧プロキシが消えたことを確認しました。
   切り替え用の Kustomize オーバーレイを適用し、従来の LAN IP と Tailscale 名で5経路が応答することを確認しました。
3. **Git への反映と後片付け**。Argo CD が参照する構成を切り替え後の設定に更新しました。
   旧 Ingress やコントローラーの残存リソースは手動で削除する手順としました。
   最後に切り替え用オーバーレイを廃止し、前後で Kustomize の生成結果が一致することを確認しました。

## 移行後の構成

LAN・Tailscale 向けの Envoy Gateway には、cert-manager が Cloudflare DNS-01 で発行するワイルドカード証明書を設定しました。
監視系のサービスをそれぞれの HTTPS サブドメインに移し、Argo CD と Registry もこの Gateway にひも付けました。

### Cloudflare Tunnel で新たに外部公開

Gateway API へ移行したついでに、Cloudflare Tunnel 経由の外部公開も始めました。
外部公開用の Gateway には Cloudflare Kubernetes Gateway を使っています。
公開するサービスの`HTTPRoute`は Cloudflare 用の Gateway にひも付け、rss-reader の試験公開には Cloudflare Access を使いました。

```text
LAN / Tailscale → Envoy の Gateway      → 内部向け HTTPRoute → Service
インターネット  → Cloudflare の Gateway → 公開用 HTTPRoute   → Service
                  （Cloudflare Tunnel）
```

入口を分けたことで、各サービスの公開範囲は`HTTPRoute`が参照する Gateway から確認できます。

## まとめ

ingress-nginx が担っていた5経路を Envoy Gateway の`HTTPRoute`に移し、切り替え時には LAN と Tailscale の接続先を引き継ぎました。
その後、内部向けの HTTPS 化を進め、インターネット向けには Cloudflare Tunnel で新たに入口を設けました。
入口の設定と転送ルールが分かれているので、共通のリスナー設定と各サービスの公開範囲を個別に把握できます。
