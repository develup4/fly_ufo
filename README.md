# Fly UFO
이제는 밈(Meme)이 되어버린 일론 머스크🚀의 “화성 갈끄니까”를 이뤄봅시다. `UFO`를 띄워 대기권을 떠나 우주까지 떠나보는 겁니다. 어디까지 갈 수 있을까요?


![image](https://user-images.githubusercontent.com/8960704/223038903-bdfd6f36-251e-4a03-8567-6a67934d6569.png)


## 게임의 룰
UFO에는 **좌우에 엔진**이 있습니다. 양쪽의 힘이 균일하지 못하면 한 쪽으로 기울어지겠죠. 유저는 양 쪽 엔진을 적절하게 조작하여 장애물을 피하고 연료와 동전을 획득하며 끊임없이 나아가야 합니다. 군데군데 숨어있는 히든미션들을 잘 활용하세요. 보상과 함께 명예로운 조종사가 될 수 있습니다. 그리고 마지막으로 각종 아이템들이 도움이 될 것 입니다. 거대화, 부스터 등 숨겨진 아이템들을 확인해보세요!

### 조작법
하단 좌우의 버튼을 통해 좌우의 엔진을 구동시킬 수 있습니다. 잘 생각해보면 **켜는 엔진의 반대 방향으로 UFO가 움직이는 것**을 알 수 있습니다. 물론 연습이 조금 필요합니다. 한가지 팁을 드리자면 양쪽 엔진을 모두 켜서 직진하는 것을 기본으로 하고 **한 쪽씩 손을 떼며 방향을 설정**해보세요. 훨씬 쉬울 것입니다. 그리고 궁극의 기술 `드리프트`가 있습니다. 엔진 구동 버튼을 두 번 연타해보세요. 즉시 방향을 전환하여 움직일 수 있습니다. 장애물을 피할 때 유용할거에요! 

### 지구 대기권(0 ~ 100km)
- `먹구름☁️`: 길게 펼쳐진 이 방해물은 위로 올라가는 것을 방해합니다. 좌우로 피해갈 수도 있지만 뭔가 다른 방법도 있지 않을까요?
- `비행기✈️`: 가로로 이동하는 비행기를 잘 피해가도록 합시다. 경고 표시를 항상 주의해야 할 것입니다.
- `열기구🎈`: 계속 올라가는 장애물입니다. 은근히 까다롭습니다.
- `유성☄️`: 하필이면 나를 향해 날라오느 유성을 피해야 합니다. 이 게임은 가로 이동이 어려우니 많은 훈련을 통해 이를 피해봅시다.

### 우주(100km ~ )
- `멈춰있는 소행성🪐`: 마치 멈춰있는 듯 UFO를 방해하는 소행성입니다. 대기권의 구름과 같이 피해봅시다.
- `궤도운동하는 소행성🪐`: 일정한 궤도 회전하는 소행성입니다. 패턴을 파악해서 피해봅시다.
- `블랙홀🌀`: 근처에 가면 UFO가 빨려들고 맙니다! 가까이 하지 않는 것이 최선입니다.


![image](https://user-images.githubusercontent.com/8960704/223045256-f21e262d-9f34-47b1-975b-d1c25e1bfe09.png)


## 실행 방법
### 브라우저 (2.1)
**[▶ 브라우저에서 바로 하기](https://develup4.github.io/fly_ufo/)** (PC, 안드로이드, 아이폰)

WebGL2를 지원하는 최신 브라우저가 필요합니다. 폰은 화면 아래 좌우 버튼을 누르면 되고, PC에서는 **← → 키(또는 A, D)** 가 좌우 버튼 대신입니다. 두 키를 함께 누르면 양쪽 엔진이 켜지고, 한 키를 두 번 빠르게 누르면 드리프트합니다. Esc는 일시정지와 뒤로, Enter는 다음 화면입니다. 첫 비행 전에 조종법이 나오고, 설정에서 다시 볼 수 있습니다. 다른 앱이나 탭으로 나가면 비행이 저절로 멈춥니다. 점수와 저장은 그 브라우저에만 남습니다.

### 안드로이드 APK
[`release/FlyUFO-2.1.apk`](release/FlyUFO-2.1.apk)를 안드로이드 기기에 받아 실행하면 설치됩니다. Android 7.0 이상이 필요합니다.

| 버전 | 파일 | 대상 |
|---|---|---|
| **2.1 (2026)** | `release/FlyUFO-2.1.apk` | 요즘 기기 (64비트 전용 기기 포함) |
| 원작 (2013) | `release/legacy/fly_ufo.apk` | 그 시절 기기, 한국어 |
| 원작 (2013) | `release/legacy/fly_ufo_english.apk` | 그 시절 기기, 영어 |

원작 APK는 32비트 전용이라 Galaxy S25 같은 최신 기기에는 설치되지 않습니다. 2.1은 아직 실기기에서 검증하지 않았습니다.

## 2.1에서 달라진 점
![2.1 화면](docs/screenshots.png)

원작의 씬, 그림, 소리, 수치, C# 스크립트를 변환해 새 실행 환경에서 돌립니다. 그 위에 아래 내용을 더했습니다.

### 레벨 디자인
원작은 장애물을 피하지 않고 직진해도 멀리 갈 수 있었습니다. 2.1은 피하는 실력이 기록에 드러나도록 바꿨습니다.

- **장애물 관문**: 화면 폭 전체를 막고 지나갈 틈을 하나 둡니다. 같은 줄로 계속 직진할 수 없게 배치합니다.
- **좁은 길**: 더 위험하지만 보상이 큰 틈이 가끔 하나 더 나옵니다.
- **콤보**: 관문 통과와 아슬아슬한 회피로 쌓이고, 콤보가 높을수록 별 점수가 커집니다.
- **조준 유성**: 한자리에 오래 머물면 그 자리로 유성이 날아옵니다.
- **난이도 흐름**: 긴장 구간과 휴식 구간이 반복되며 속도, 연료 소모, 피해량이 점점 오릅니다.
- **버그 수정**: 블랙홀의 끌어당김이 작동하지 않던 문제와 우주 난이도 전환 순서가 뒤바뀐 문제를 고쳤습니다.

자동 조종 6~8판의 평균 비행 거리입니다. 체력은 같게 맞췄고, 2.1은 엔진도 최대로 강화한 상태입니다.

| 비행 방식 | 2.0 (원작 배치) | 2.1 |
|---|---|---|
| 벽에 붙어 직진 | 124km | 57km |
| 가운데로 직진 | 136km | 89km |
| 보통 실력 | 94km | 97km |
| 잘 피하기 | 206km | 203km |

### 새로 구현한 기능
- 점수 저장, 신기록, 주간 랭킹과 보상, 내 기록
- 레벨과 경험치, 업적, 능력과 엔진 강화
- 출발 아이템 4종(부스터, 자석, 보호막, 부활), 하트, 우편함, 일일 선물
- 일시정지, 설정, 자랑하기

랭킹은 기기 안에서만 동작하며, 상대는 "라이벌"로 표시되는 가상 캐릭터입니다.

## 디렉토리 구조
```
original/           2026-12-29까지의 원본 그대로 (고치지 않음, 아래 "원본 보관" 참고)
unity/              2013년 원작 Unity 4.3 프로젝트
  Assets/             씬, 스크립트(C#), 그림, 소리
  ProjectSettings/
port/               2.x 버전 소스 (웹과 APK가 같은 코드)
  build.sh            전체 빌드 (unity/ → 웹 페이지 → APK)
  runtime/            Unity API를 흉내 낸 작은 실행 환경 (WebGL2, planck.js)
  game/               게임별 코드
    ufo.js              화면과 게임 연결
    patch.js            원작 스크립트 보정
    level.js            레벨 디자인 (수치는 파일 위쪽 LV.T)
    meta.js             저장, 랭킹, 강화, 메뉴
    guide.js            첫 비행 조종법, 자동 일시정지, PC 키보드 메뉴
  tools/              변환 도구: 씬 내보내기, C# → JS, 묶기
  android/            APK 껍데기(WebView)와 서명 스크립트
  assets/             한국어 업적 문구 (원작 한국어 APK에서 추출)
  test/               화면 점검, 난이도 측정
release/            설치용 APK (legacy/ 는 원작)
docs/               README 이미지
.github/workflows/  웹 버전을 GitHub Pages에 배포 (pages.yml)
```

### 유료 에셋
재배포할 수 없는 유료 에셋은 레포에서 뺐습니다. Cartoon FX는 새 버전의 이펙트가 쓰는 파일만 남겼습니다. `port/` 빌드에는 영향이 없습니다. `unity/`를 Unity에서 열려면 NGUI 3.0.8과 Cartoon FX 1·2를 직접 구해 임포트해야 합니다.

## 빌드 방법
Ubuntu/Debian 기준입니다. Unity는 필요 없습니다.

```bash
sudo apt install nodejs npm default-jdk-headless aapt apksigner zipalign dalvik-exchange libandroid-23-java
cd port
pip install -r requirements.txt
./build.sh        # build/www 와 build/FlyUFO-2.1.apk 생성
./build.sh web    # 브라우저용 build/www 만 생성
```

따로 지정하지 않으면 테스트용 키로 서명합니다. 이미 설치한 배포판에 업데이트로 덮어쓰려면 배포판과 같은 키가 필요합니다.

```bash
KEYSTORE=/절대경로/release.jks KEYSTORE_PASS=비밀번호 ./build.sh
```

서명 키는 레포에 올리지 않습니다. 새 버전을 낼 때는 `android/make.sh`의 `VC`와 `VN`을 올리세요.

웹 버전만 브라우저로 확인하려면 `./build.sh web` 후 `python3 -m http.server -d build/www` 를 실행하고 http://localhost:8000 을 여세요.

테스트는 `build.sh` 실행 후에 돌립니다. `play.mjs`는 브라우저 없이 로비부터 추락까지 한 바퀴 돌고, 배포 전에도 자동으로 돕니다. 나머지는 처음 한 번 `playwright install chromium`이 필요합니다.

```bash
node test/play.mjs                    # 첫 비행, 일시정지, 결과까지
python3 test/run.py test/smoke.py     # 아이템, 하트, 저장, 일시정지
python3 test/run.py test/menus.py     # 메뉴 화면 캡처 (build/shots)
python3 test/run.py test/balance.py   # 비행 방식별 평균 거리
```

## 웹 배포
`master`에 push하면 [`.github/workflows/pages.yml`](.github/workflows/pages.yml)이 `port/`로 웹 버전을 빌드해 GitHub Pages에 올립니다. 처음 한 번은 저장소 **Settings > Pages > Build and deployment > Source**를 **GitHub Actions**로 바꿔야 합니다. Actions 탭의 "Deploy web to GitHub Pages"에서 직접 다시 돌릴 수도 있습니다.

## 개발 배경
이 게임은 2013년 개발된 Unity 3D 엔진으로 작성된 캐쥬얼한 Mobile Game입니다. 삼성 소프트웨어 멤버십의 프로젝트로 시작된 프로젝트로 안드로이드 기기를 타겟으로 개발된 모바일 게임입니다. 세 명의 프로그래머🧑‍💻, 한 명의 기획자🧑‍💼 그리고 가장 힘든 작업을 진행해 준 한 명의 디자이너👩‍🎨에 의해 두 달만에 개발되었습니다. 2023년 3월에도 잘 실행이 되었고, 2026년에는 최신 기기에서도 돌아가도록 옮겼습니다. 부디 잘 즐겨주세요!

### 수상경력
- 2013 제2회 갈라랩 모바일게임 공모전 대상🎊
- 2014 Microsoft Imagine Cup Korea Round 2🎉

## 개발 기술
- 원작: Unity 3D 4.3, 2D Toolkit, NGUI, Spine, C#
- 2.x: JavaScript, WebGL2, planck.js, Android WebView, Python(변환 도구)

## 게임 영상
[![Video Label](http://img.youtube.com/vi/z9FUXDoYJjE/0.jpg)](https://youtu.be/z9FUXDoYJjE?t=0s)


## 원본 보관
[`original/`](original)은 2026년 12월 29일까지 손으로 작성한 코드와 README를 한 글자도 바꾸지 않고 보관한 곳입니다. 원래 README는 [`original/README.md`](original/README.md)에 있고, 원본의 마지막 커밋은 `62d54ec`입니다. 다만 재배포할 수 없는 유료 Asset Store 에셋(NGUI, 2D Toolkit, Cartoon FX)은 원본 폴더에서도 뺐습니다. 지난 커밋 기록에는 남아 있습니다. 이 폴더가 조금이라도 바뀌면 `Protect original` 검사(`.github/workflows/protect-original.yml`)가 실패하고, `CODEOWNERS`로 저장소 주인의 리뷰가 필요하게 해 두었습니다. 새로 고칠 것은 바깥 폴더에 만드세요.

## 라이센스
GPL license

메뉴에 쓰인 주아체(Jua)는 SIL Open Font License를 따릅니다.
