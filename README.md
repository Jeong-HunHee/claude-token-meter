# token-meter

Claude Code 데스크톱 앱에서 **지시를 하나 끝낼 때마다 토큰 사용량, 금액, 요금제 한도를** 입력창 위에 보여 주는 모드예요.

A Claude Code mod that shows, above the prompt, the tokens and cost of each instruction, the session totals, and your plan's usage limits with their reset times.

```
  이번  183K 입력 · 155 출력 · 요청 1회 · $0.04    │  누적  1.62M 입력 · 3.6K 출력 · $12.20
  5시간 ■■■■■■□□□□ 58%   ↻ 18:00                  │  주간 ■□□□□□□□□□ 5%   ↻ 12/14 13:00
```

## 보이는 내용

| 항목 | 뜻 |
|---|---|
| 이번 | 방금 끝난 지시 하나에 쓴 입력·출력 토큰, 모델 요청 횟수, 금액 |
| 누적 | 이 세션에서 지금까지 쓴 토큰과 금액 |
| 5시간 / 주간 | 요금제 사용 한도를 얼마나 썼는지와 다시 채워지는 시각(한국 시간) |

- 입력 토큰에는 캐시에서 읽은 토큰과 캐시에 쓴 토큰이 함께 들어가요.
- 금액은 앱이 계산한 API 기준 금액이에요. 구독 요금제라면 실제로 청구되는 돈은 아니고, 사용량을 가늠하는 값이에요.
- 표시는 앱이 이미 가진 숫자를 읽어서 그리기만 해요. 이 모드 때문에 토큰이 더 들지는 않아요.
- 앱을 다시 시작하면 누적 토큰은 0부터 다시 세요. 누적 금액은 앱이 따로 세서 이어져요.

## 설치

Claude Code 입력창에 차례로 입력하세요.

```
/plugin marketplace add Jeong-HunHee/claude-token-meter
/plugin install token-meter@hunhee-mods
```

터미널에서는 이렇게 해도 돼요.

```
claude plugin marketplace add Jeong-HunHee/claude-token-meter
claude plugin install token-meter@hunhee-mods --scope user
```

설치한 뒤 앱을 다시 시작하고, 지시를 하나 끝내면 표시가 나타나요.

예전에 `token-meter@my-mods`로 설치했다면, 아래처럼 지우고 다시 설치하세요.

```
/plugin uninstall token-meter@my-mods
/plugin marketplace remove my-mods
```

그다음 위의 설치 순서를 다시 따라 하면 돼요.

## 끄기

```
claude plugin disable token-meter@hunhee-mods
```

## 파일

- `hooks/register.tsx` — 토큰을 세고 표시를 그리는 코드
- `types/index.d.ts` — 모드가 세션에 저장하는 값의 형식
- `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` — 설치용 정보

## 라이선스

MIT
