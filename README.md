# token-meter

Claude Code 데스크톱 앱에서 **지시를 하나 끝낼 때마다 토큰 사용량, 금액, 요금제 한도를** 입력창 위에 보여 주는 모드예요.

A Claude Code mod that shows, above the prompt, the tokens and cost of each instruction, the session totals, and your plan's usage limits with their reset times.

```
  이번  183K 입력 · 155 출력 · 요청 1회 · $0.04    │  누적  1.62M 입력 · 3.6K 출력 · $12.20
  5시간 ▰▰▰▰▰▰▱▱▱▱ 58%   ↻ 18:00                  │  주간 ▰▱▱▱▱▱▱▱▱▱ 5%   ↻ 12/14 13:00
```

<!-- 스크린샷 자리: 실제 화면을 찍어 docs/screenshot.png 로 올린 뒤 아래 줄의 주석 표시를 지우세요.
![token-meter 실제 화면](docs/screenshot.png)
-->

## 보이는 내용

| 항목 | 뜻 |
|---|---|
| 이번 | 방금 끝난 지시 하나에 쓴 입력·출력 토큰, 모델 요청 횟수, 금액 |
| 누적 | 이 세션에서 지금까지 쓴 토큰과 금액 |
| 5시간 / 주간 | 요금제 사용 한도를 얼마나 썼는지와 다시 채워지는 시각(내 컴퓨터 시간대 기준) |

- 입력 토큰에는 캐시에서 읽은 토큰과 캐시에 쓴 토큰이 함께 들어가요.
- 금액은 앱이 계산한 API 기준 금액이에요. 구독 요금제라면 실제로 청구되는 돈은 아니고, 사용량을 가늠하는 값이에요.
- 표시는 앱이 이미 가진 숫자를 읽어서 그리기만 해요. 이 모드 때문에 토큰이 더 들지는 않아요.
- 새 대화를 열면 바로 표시줄이 떠요. 첫 지시가 끝나기 전에는 "이번 첫 지시를 기다리는 중"과, 마지막으로 본 5시간·주간 한도가 보여요(리셋 시각이 지난 한도는 0%).
- 앱을 다시 시작하면 누적 토큰은 0부터 다시 세요. 누적 금액은 앱이 따로 세서 이어져요.

## 쓰기 전에 필요한 것

- **Claude Code 데스크톱 앱** (모드 기능이 들어간 최신 버전). 웹(claude.ai)이나 모바일 앱에서는 보이지 않아요.
- **5시간 / 주간 한도 줄**은 Pro·Max 같은 구독 요금제로 로그인했을 때만 나와요. API 키로 쓰면 이 줄 없이 토큰·금액 줄만 보여요.
- 한도가 다시 채워지는 시각은 **내 컴퓨터 시간대 기준**으로 보여요.

## 설치

Claude Code 입력창에 차례로 입력하세요.

```
/plugin marketplace add Jeong-HunHee/maveon-plugins
/plugin install token-meter@maveon
```

터미널에서는 이렇게 해도 돼요.

```
claude plugin marketplace add Jeong-HunHee/maveon-plugins
claude plugin install token-meter@maveon --scope user
```

설치한 뒤 앱을 다시 시작하고, 지시를 하나 끝내면 표시가 나타나요.

예전 이름(`my-mods` 또는 `hunhee-mods`)으로 설치했다면, 그 이름으로 아래처럼 지우고 다시 설치하세요. 예를 들어 `my-mods`였다면:

```
/plugin uninstall token-meter@my-mods
/plugin marketplace remove my-mods
```

그다음 위의 설치 순서를 다시 따라 하면 돼요.

## 잠깐 끄기 / 다시 켜기

```
claude plugin disable token-meter@maveon
claude plugin enable token-meter@maveon
```

끄거나 켠 뒤에는 앱을 다시 시작하세요.

## 완전히 지우기

Claude Code 입력창에 차례로 입력하세요.

```
/plugin uninstall token-meter@maveon
/plugin marketplace remove maveon
```

터미널에서는 이렇게 해도 돼요.

```
claude plugin uninstall token-meter@maveon
claude plugin marketplace remove maveon
```

1. 첫 줄은 모드를 지워요.
2. 둘째 줄은 설치할 때 추가한 목록(마켓플레이스)을 지워요. 이 목록에서 받은 다른 모드가 있다면 그것도 함께 지워지니 주의하세요.
3. 앱을 다시 시작하면 입력창 위 표시가 사라져요.

이 모드는 따로 파일을 만들거나 설정을 바꾸지 않아서, 위 두 줄이면 깨끗하게 정리돼요.

## 파일

- `hooks/register.tsx` — 토큰을 세고 표시를 그리는 코드
- `types/index.d.ts` — 모드가 세션에 저장하는 값의 형식
- `.claude-plugin/plugin.json` — 설치용 정보 (설치 목록은 [maveon-plugins](https://github.com/Jeong-HunHee/maveon-plugins)에 있어요)

## 라이선스

MIT
