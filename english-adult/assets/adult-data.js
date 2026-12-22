/* 뉴랑 전화영어 — 성인 실전 회화 트랙 데이터
   2026-12-22 제작 · 15년 차 시니어 디자이너 / 1인 스튜디오 기준 B1~C1 */
(function () {
  'use strict';

  var WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

  var TRACKS = [
    {
      id: 'interview', ko: '면접·포트폴리오', en: 'Interview & Portfolio', level: 'B1–B2', tone: '건조하고 명확한 실무 동료 톤',
      goal: '15년 차 디자이너의 경험을 짧고 설득력 있게 전달한다.',
      scenarios: [
        {
          id: 'interview-intro', title: 'Tell me about yourself', ko: '60초 자기소개', minutes: 15,
          situation: '첫 질문입니다. 15년 차 디자이너로서 강점과 최근 하는 일을 60초 안에 정리합니다.',
          warmup: ['Could you introduce yourself in one minute?', 'What do you do these days?', 'How would your last client describe you?'],
          patterns: [
            { en: 'I’m a senior designer with 15 years of experience across brand and e-commerce.', ko: '브랜드와 이커머스 전반에서 15년 경력의 시니어 디자이너입니다.', tip: 'with + 경력 연수로 한 문장에 요약' },
            { en: 'Most recently, I’ve been running a small design studio of my own.', ko: '최근에는 작은 디자인 스튜디오를 직접 운영하고 있습니다.', tip: '지금까지 이어지는 일은 현재완료 진행' },
            { en: 'What I enjoy most is turning unclear briefs into clear visual systems.', ko: '가장 좋아하는 일은 불명확한 브리프를 명확한 시각 시스템으로 바꾸는 것입니다.', tip: 'What I enjoy most is + 동명사' },
            { en: 'I’d describe myself as a generalist with strong execution.', ko: '실행력이 강한 제너럴리스트라고 설명하겠습니다.', tip: 'describe myself as + 명사' }
          ],
          words: [
            { word: 'generalist', meaning: '두루 능한 사람, 제너럴리스트', example: 'I’m a generalist who can cover both brand and product.' },
            { word: 'execution', meaning: '실행(력)', example: 'She has strong execution and attention to detail.' },
            { word: 'end-to-end', meaning: '처음부터 끝까지', example: 'I handle projects end-to-end.' },
            { word: 'brief', meaning: '브리프, 의뢰서', example: 'The brief was short, but the goal was clear.' },
            { word: 'deliverable', meaning: '결과물, 납품물', example: 'The final deliverable was a 40-page brand guide.' },
            { word: 'take ownership', meaning: '주도적으로 맡다', example: 'I like to take ownership of a project from day one.' }
          ]
        },
        {
          id: 'interview-portfolio', title: 'Walk me through your portfolio', ko: '포트폴리오 프로젝트 설명', minutes: 15,
          situation: '프로젝트 하나를 골라 문제·역할·과정·결과를 순서대로 설명합니다.',
          warmup: ['Which project are you most proud of?', 'Pick one piece and tell me about it.', 'What was your role in that project?'],
          patterns: [
            { en: 'This project was for a local pet brand that wanted to look more premium.', ko: '현지 반려동물 브랜드가 더 고급스러워 보이길 원해서 시작한 프로젝트입니다.', tip: 'who wanted to + 동사' },
            { en: 'My role covered research, art direction, and the final layout.', ko: '리서치, 아트 디렉션, 최종 레이아웃까지 맡았습니다.', tip: 'covered + 역할 나열' },
            { en: 'The biggest challenge was keeping it simple without losing warmth.', ko: '가장 어려운 점은 따뜻함을 잃지 않으면서 단순하게 만드는 것이었습니다.', tip: 'The biggest challenge was + 동명사' },
            { en: 'The result was a thirty percent lift in click-through rate.', ko: '결과적으로 클릭률이 30% 올랐습니다.', tip: 'lift = 상승폭' }
          ],
          words: [
            { word: 'portfolio', meaning: '포트폴리오', example: 'My portfolio has six case studies.' },
            { word: 'art direction', meaning: '아트 디렉션', example: 'I led the art direction for the rebrand.' },
            { word: 'layout', meaning: '레이아웃', example: 'The layout is clean but still feels warm.' },
            { word: 'click-through rate', meaning: '클릭률', example: 'We raised the click-through rate by 30 percent.' },
            { word: 'case study', meaning: '사례 연구', example: 'Write each project up as a short case study.' },
            { word: 'premium', meaning: '고급스러운', example: 'The new package looks more premium.' }
          ]
        },
        {
          id: 'interview-why', title: 'Why do you want this role?', ko: '지원 동기와 강점', minutes: 12,
          situation: '왜 이 자리인지, 무엇을 가져올 수 있는지, 앞으로 어떻게 성장하고 싶은지 말합니다.',
          warmup: ['Why this company?', 'What would you bring to the team?', 'Where do you see yourself in three years?'],
          patterns: [
            { en: 'I’m looking for a team where I can focus on one product and go deep.', ko: '한 제품에 집중해서 깊이 파고들 수 있는 팀을 찾고 있습니다.', tip: 'where I can + 동사' },
            { en: 'I’d bring a wide range of experience from agency and in-house work.', ko: '에이전시와 인하우스 경험을 폭넓게 가져올 수 있습니다.' },
            { en: 'I’m comfortable taking a brief from scratch to launch.', ko: '브리프부터 런칭까지 맡는 것이 익숙합니다.', tip: 'from scratch = 처음부터' },
            { en: 'I’d like to grow into a leadership role over time.', ko: '시간이 지나며 리더 역할로 성장하고 싶습니다.', tip: 'grow into + 역할' }
          ],
          words: [
            { word: 'in-house', meaning: '사내(인하우스)', example: 'I spent four years in an in-house design team.' },
            { word: 'agency', meaning: '에이전시', example: 'Agency work taught me to move fast.' },
            { word: 'from scratch', meaning: '처음부터', example: 'We built the design system from scratch.' },
            { word: 'launch', meaning: '출시, 런칭', example: 'The launch is scheduled for March.' },
            { word: 'leadership', meaning: '리더십', example: 'I’d like to grow into a leadership role.' },
            { word: 'role', meaning: '역할, 직무', example: 'This role fits my strengths well.' }
          ]
        }
      ]
    },
    {
      id: 'critique', ko: '디자인 피드백', en: 'Design Critique', level: 'B2', tone: '직접적이지만 감정 없이, 근거를 붙여 말한다',
      goal: '좋은 점은 인정하고, 고칠 곳은 이유와 대안까지 말한다.',
      scenarios: [
        {
          id: 'critique-give', title: 'Giving feedback on a junior’s design', ko: '후배 디자인에 피드백', minutes: 15,
          situation: '후배가 올린 시안을 보고, 좋은 점은 인정하면서 고칠 곳을 구체적으로 짚습니다.',
          warmup: ['Take a look at this screen. What do you think?', 'How would you give feedback on this?', 'What’s one thing you’d change first?'],
          patterns: [
            { en: 'The layout is clean, but the hierarchy isn’t clear yet.', ko: '레이아웃은 깔끔한데, 위계가 아직 명확하지 않아요.', tip: '긍정 → but → 지적 순서' },
            { en: 'What if we made the headline bigger and cut one of the sidebars?', ko: '헤드라인을 키우고 사이드바 하나를 빼면 어떨까요?', tip: 'What if we + 과거형 = 부드러운 제안' },
            { en: 'The color feels a bit heavy. Could we try a lighter slate?', ko: '색이 조금 무거워요. 더 밝은 슬레이트로 해 볼까요?' },
            { en: 'I like the direction — let’s tighten the spacing.', ko: '방향은 좋아요. 간격을 조금 조여 봅시다.', tip: 'tighten spacing = 간격을 좁히다' }
          ],
          words: [
            { word: 'hierarchy', meaning: '위계', example: 'The visual hierarchy needs more contrast.' },
            { word: 'sidebar', meaning: '사이드바', example: 'We added a sidebar with filters.' },
            { word: 'spacing', meaning: '간격', example: 'Let’s tighten the spacing between sections.' },
            { word: 'slate', meaning: '슬레이트(회청색)', example: 'A lighter slate feels more calm.' },
            { word: 'direction', meaning: '방향', example: 'I like the direction you’re going.' },
            { word: 'tighten', meaning: '조이다, 좁히다', example: 'Can we tighten the top margin?' }
          ]
        },
        {
          id: 'critique-receive', title: 'Receiving feedback from a client', ko: '클라이언트 피드백에 답하기', minutes: 15,
          situation: '클라이언트가 시안이 마음에 안 듯합니다. 방어하지 않고 이유를 묻고 대안을 제시합니다.',
          warmup: ['The client says the design feels flat. What do you say?', 'How do you respond to vague feedback?', 'What if they ask for a bigger logo?'],
          patterns: [
            { en: 'That’s a fair point. Let me walk you through my reasoning.', ko: '타당한 지적입니다. 제가 생각한 이유를 설명드릴게요.', tip: 'walk someone through = 차근차근 설명하다' },
            { en: 'We can try that, but it may affect how the call-to-action stands out.', ko: '시도해 볼 수 있지만, CTA가 눈에 띄는 데 영향이 있을 수 있어요.' },
            { en: 'I’ll revise the first section and share an update by tomorrow.', ko: '첫 섹션을 수정해서 내일까지 업데이트를 공유드릴게요.' },
            { en: 'Could you tell me which part feels off to you?', ko: '어느 부분이 어색하게 느껴지시는지 말씀해 주시겠어요?', tip: 'feel off = 어색하다, 어긋나다' }
          ],
          words: [
            { word: 'fair point', meaning: '타당한 지적', example: 'That’s a fair point. Let me explain.' },
            { word: 'reasoning', meaning: '이유, 논리', example: 'Let me walk you through my reasoning.' },
            { word: 'call-to-action', meaning: '행동 유도 버튼(CTA)', example: 'The call-to-action should stand out more.' },
            { word: 'stand out', meaning: '눈에 띄다', example: 'The button doesn’t stand out enough.' },
            { word: 'revise', meaning: '수정하다', example: 'I’ll revise the first section today.' },
            { word: 'feel off', meaning: '어색하게 느껴지다', example: 'Something feels off in the header.' }
          ]
        },
        {
          id: 'critique-rationale', title: 'Presenting a design rationale', ko: '디자인 의도 설명', minutes: 12,
          situation: '왜 이렇게 만들었는지 근거와 함께 설명합니다. 취향이 아니라 목표와 이유로 말합니다.',
          warmup: ['Why did you choose this layout?', 'What was the main goal of this page?', 'Why did you remove the icons?'],
          patterns: [
            { en: 'The main goal here is to make the next step obvious.', ko: '여기서 핵심 목표는 다음 행동이 바로 보이게 하는 것입니다.' },
            { en: 'We used a low-saturation palette so the product stands out.', ko: '제품이 돋보이도록 저채도 팔레트를 썼습니다.' },
            { en: 'This type scale gives the page a clear rhythm.', ko: '이 타입 스케일이 페이지에 명확한 리듬을 줍니다.' },
            { en: 'The reason we removed the icon is to reduce visual noise.', ko: '아이콘을 뺀 이유는 시각적 소음을 줄이기 위해서입니다.' }
          ],
          words: [
            { word: 'rationale', meaning: '근거, 이유', example: 'Can you explain the rationale behind this choice?' },
            { word: 'low-saturation', meaning: '저채도', example: 'We kept the palette low-saturation.' },
            { word: 'palette', meaning: '팔레트', example: 'The palette is calm and muted.' },
            { word: 'type scale', meaning: '타입 스케일', example: 'A clear type scale keeps the page readable.' },
            { word: 'visual noise', meaning: '시각적 소음', example: 'Remove the icons to cut visual noise.' },
            { word: 'rhythm', meaning: '리듬', example: 'The spacing gives the layout a calm rhythm.' }
          ]
        }
      ]
    },
    {
      id: 'travel', ko: '해외 출장·여행', en: 'Business Travel', level: 'B1', tone: '짧고 실용적으로, 필요한 것만 정확히',
      goal: '공항·호텔·이동·지연 상황에서 필요한 말을 바로 꺼낸다.',
      scenarios: [
        {
          id: 'travel-airport', title: 'Airport & hotel check-in', ko: '공항·호텔 체크인', minutes: 12,
          situation: '해외 출장 도착. 입국심사와 호텔 체크인에서 필요한 말을 합니다.',
          warmup: ['What’s the purpose of your visit?', 'Do you have a reservation?', 'How long will you be staying?'],
          patterns: [
            { en: 'I’m here for a design conference.', ko: '디자인 컨퍼런스 때문에 왔습니다.', tip: '입국 목적은 I’m here for + 명사' },
            { en: 'I have a reservation under the name Han.', ko: '한(Han)이라는 이름으로 예약했습니다.', tip: 'under the name ~' },
            { en: 'Is late check-out available?', ko: '늦은 체크아웃이 가능한가요?' },
            { en: 'Could you help me get a receipt for this stay?', ko: '이번 숙박 영수증을 받을 수 있게 도와주시겠어요?' }
          ],
          words: [
            { word: 'reservation', meaning: '예약', example: 'I have a reservation for two nights.' },
            { word: 'check-out', meaning: '체크아웃', example: 'Late check-out is available until two.' },
            { word: 'receipt', meaning: '영수증', example: 'Could you email me the receipt?' },
            { word: 'stay', meaning: '숙박', example: 'I’ll extend my stay by one night.' },
            { word: 'conference', meaning: '컨퍼런스, 학회', example: 'I’m here for a design conference.' },
            { word: 'available', meaning: '가능한', example: 'Is a quiet room available?' }
          ]
        },
        {
          id: 'travel-city', title: 'Getting around a new city', ko: '낯선 도시 이동', minutes: 12,
          situation: '컨벤션 센터까지 어떻게 가는지, 택시와 지하철을 이용하며 묻습니다.',
          warmup: ['How do I get to the convention center?', 'Is it far from here?', 'Which line should I take?'],
          patterns: [
            { en: 'How long does it take to get to the convention center?', ko: '컨벤션 센터까지 얼마나 걸려요?' },
            { en: 'Does this train go straight to the station?', ko: '이 열차가 역까지 직행인가요?' },
            { en: 'I’d like a taxi to the airport at seven.', ko: '7시에 공항으로 가는 택시를 부탁해요.' },
            { en: 'Is there a convenience store nearby?', ko: '근처에 편의점이 있나요?' }
          ],
          words: [
            { word: 'convention center', meaning: '컨벤션 센터', example: 'The convention center is next to the river.' },
            { word: 'straight', meaning: '직행으로', example: 'Does this bus go straight to the airport?' },
            { word: 'nearby', meaning: '근처에', example: 'Is there a pharmacy nearby?' },
            { word: 'transfer', meaning: '환승', example: 'You need to transfer at the next station.' },
            { word: 'platform', meaning: '승강장', example: 'The train leaves from platform three.' },
            { word: 'fare', meaning: '요금', example: 'How much is the fare?' }
          ]
        },
        {
          id: 'travel-delay', title: 'An unexpected delay', ko: '예상치 못한 지연', minutes: 12,
          situation: '항공편이 지연되어 환승이 걱정됩니다. 재예약과 보상을 문의합니다.',
          warmup: ['Your flight is delayed. What do you say?', 'What if you miss your connection?', 'What would you ask the airline staff?'],
          patterns: [
            { en: 'My flight has been delayed by two hours.', ko: '제 항공편이 두 시간 지연됐어요.', tip: 'has been delayed 현재완료 수동' },
            { en: 'I might miss my connection.', ko: '환승을 놓칠 것 같아요.' },
            { en: 'Could you rebook me on the next flight?', ko: '다음 항공편으로 다시 예약해 주시겠어요?' },
            { en: 'Is there any compensation for the wait?', ko: '기다린 것에 대한 보상이 있나요?' }
          ],
          words: [
            { word: 'delayed', meaning: '지연된', example: 'The flight is delayed by two hours.' },
            { word: 'connection', meaning: '환승', example: 'I have a tight connection in Tokyo.' },
            { word: 'rebook', meaning: '재예약하다', example: 'Could you rebook me on the next flight?' },
            { word: 'compensation', meaning: '보상', example: 'Is any compensation available for the delay?' },
            { word: 'layover', meaning: '경유', example: 'We have a three-hour layover in Dubai.' },
            { word: 'on time', meaning: '정시에', example: 'The next flight leaves on time.' }
          ]
        }
      ]
    },
    {
      id: 'meeting', ko: '비즈니스 미팅', en: 'Meetings & Clients', level: 'B2', tone: '짧게 주고받고, 결정과 다음 행동을 남긴다',
      goal: '미팅을 열고, 범위와 일정을 협상하고, 업무를 인수인계한다.',
      scenarios: [
        {
          id: 'meeting-kickoff', title: 'Kicking off a client meeting', ko: '미팅 시작', minutes: 15,
          situation: '미팅을 열고 목표와 순서를 정리합니다.',
          warmup: ['Thanks for joining. How would you open this meeting?', 'What’s on the agenda today?', 'How do you invite questions?'],
          patterns: [
            { en: 'Thanks for making the time today.', ko: '오늘 시간 내 주셔서 감사합니다.', tip: 'make the time = 시간을 내다' },
            { en: 'The goal of this call is to align on the direction.', ko: '이 통화의 목표는 방향을 맞추는 것입니다.' },
            { en: 'I’d like to start with the timeline, then cover the design.', ko: '일정부터 시작하고, 그다음 디자인을 다루겠습니다.' },
            { en: 'Feel free to jump in with questions.', ko: '질문 있으면 편하게 끼어들어 주세요.', tip: 'jump in = 끼어들다' }
          ],
          words: [
            { word: 'align', meaning: '맞추다, 정렬하다', example: 'We need to align on the direction first.' },
            { word: 'timeline', meaning: '일정', example: 'The timeline is tight but doable.' },
            { word: 'cover', meaning: '다루다', example: 'We’ll cover the budget in the second half.' },
            { word: 'jump in', meaning: '끼어들다', example: 'Feel free to jump in anytime.' },
            { word: 'agenda', meaning: '안건', example: 'The agenda has three items.' },
            { word: 'kick off', meaning: '시작하다', example: 'Let’s kick off with a quick update.' }
          ]
        },
        {
          id: 'meeting-scope', title: 'Negotiating scope and schedule', ko: '범위·일정 협상', minutes: 15,
          situation: '요구 사항이 늘었습니다. 일정과 예산을 조정하는 대안을 제시합니다.',
          warmup: ['The client wants two more banners by Friday. What do you say?', 'How do you say no politely?', 'How do you trade scope for time?'],
          patterns: [
            { en: 'That’s doable if we move the launch date by a week.', ko: '런칭을 일주일 미루면 가능합니다.' },
            { en: 'If you need two extra banners, we’ll need to adjust the budget.', ko: '배너 두 개가 더 필요하면 예산을 조정해야 합니다.' },
            { en: 'Let’s put that on the list as a phase-two item.', ko: '그건 2단계 항목으로 목록에 넣죠.' },
            { en: 'I’ll send a summary right after this call.', ko: '통화 끝나고 바로 정리 메일을 보내드릴게요.' }
          ],
          words: [
            { word: 'doable', meaning: '가능한', example: 'That’s doable if we start on Monday.' },
            { word: 'scope', meaning: '범위', example: 'This is outside the original scope.' },
            { word: 'adjust', meaning: '조정하다', example: 'We may need to adjust the budget.' },
            { word: 'phase', meaning: '단계', example: 'Let’s move that to phase two.' },
            { word: 'budget', meaning: '예산', example: 'The budget is fixed for now.' },
            { word: 'launch date', meaning: '런칭일', example: 'The launch date is set for March 5.' }
          ]
        },
        {
          id: 'meeting-handover', title: 'Handing over work', ko: '업무 인수인계', minutes: 12,
          situation: '협업자나 클라이언트에게 파일과 일정, 연락 방법을 넘깁니다.',
          warmup: ['How do you hand over a project?', 'Where are the files?', 'When can they reach you?'],
          patterns: [
            { en: 'Everything you need is in the link I just shared.', ko: '필요한 자료는 방금 공유한 링크에 다 있어요.' },
            { en: 'The source files are organized by page.', ko: '원본 파일은 페이지별로 정리돼 있습니다.' },
            { en: 'My working hours are nine to six, Korea time.', ko: '제 근무 시간은 한국 시간 9시부터 6시까지입니다.' },
            { en: 'If anything is unclear, just message me.', ko: '모르는 게 있으면 그냥 메시지 주세요.' }
          ],
          words: [
            { word: 'handover', meaning: '인수인계', example: 'The handover call is on Thursday.' },
            { word: 'source file', meaning: '원본 파일', example: 'The source files are in the shared folder.' },
            { word: 'organize', meaning: '정리하다', example: 'I organized the files by page.' },
            { word: 'share', meaning: '공유하다', example: 'I just shared the link with you.' },
            { word: 'clarify', meaning: '명확히 하다', example: 'Could you clarify the deadline?' },
            { word: 'working hours', meaning: '근무 시간', example: 'My working hours are nine to six.' }
          ]
        }
      ]
    },
    {
      id: 'smalltalk', ko: '스몰토크', en: 'Small Talk', level: 'B1', tone: '가볍고 편하게, 질문을 주고받는다',
      goal: '동료·클라이언트와 어색하지 않게 주말과 계획을 이야기한다.',
      scenarios: [
        {
          id: 'smalltalk-colleague', title: 'Coffee chat with a new colleague', ko: '새 동료와 커피 한 잔', minutes: 10,
          situation: '새로 온 동료와 커피를 마시며 가볍게 이야기합니다.',
          warmup: ['How’s your week going so far?', 'How long have you been with the company?', 'What do you do after work?'],
          patterns: [
            { en: 'How’s your week going so far?', ko: '이번 주는 지금까지 어때요?' },
            { en: 'I’ve been at the company for about three months.', ko: '회사에 온 지 세 달쯤 됐어요.' },
            { en: 'What do you usually do after work?', ko: '퇴근 후에 보통 뭐 하세요?' },
            { en: 'That sounds like a lot of fun.', ko: '정말 재미있겠네요.' }
          ],
          words: [
            { word: 'colleague', meaning: '동료', example: 'My colleague recommended this cafe.' },
            { word: 'so far', meaning: '지금까지', example: 'How’s the day going so far?' },
            { word: 'usually', meaning: '보통', example: 'I usually leave around six.' },
            { word: 'after work', meaning: '퇴근 후', example: 'Do you play sports after work?' },
            { word: 'sounds like', meaning: '~인 것 같다', example: 'That sounds like a great plan.' }
          ]
        },
        {
          id: 'smalltalk-weekend', title: 'Talking about a weekend', ko: '주말 이야기', minutes: 10,
          situation: '주말에 무엇을 했는지 물어보고 대답합니다.',
          warmup: ['What did you do last weekend?', 'Did you go anywhere?', 'How was the weather?'],
          patterns: [
            { en: 'I mostly stayed in and watched a series.', ko: '주로 집에 있으면서 시리즈를 봤어요.' },
            { en: 'I went hiking with my family on Sunday.', ko: '일요일에 가족과 등산을 갔어요.' },
            { en: 'The weather was freezing, but the view was worth it.', ko: '날씨가 엄청 추웠는데, 경치는 그럴 만했어요.' },
            { en: 'What did you get up to?', ko: '뭐 하고 지냈어요?', tip: 'get up to = (재미난 일을) 하다' }
          ],
          words: [
            { word: 'stay in', meaning: '집에 있다', example: 'I stayed in and cooked dinner.' },
            { word: 'series', meaning: '시리즈, 드라마', example: 'I watched a new series on the weekend.' },
            { word: 'hiking', meaning: '등산', example: 'We went hiking near the river.' },
            { word: 'freezing', meaning: '몹시 추운', example: 'It was freezing outside.' },
            { word: 'worth it', meaning: '그럴 만한', example: 'The long walk was worth it.' }
          ]
        },
        {
          id: 'smalltalk-plans', title: 'Making plans', ko: '약속 잡기', minutes: 10,
          situation: '통화나 커피 약속을 잡습니다. 시간이 되는지 묻고 초대를 보냅니다.',
          warmup: ['Are you free on Thursday?', 'How about coffee next week?', 'What time works for you?'],
          patterns: [
            { en: 'Are you free for a call on Thursday?', ko: '목요일에 통화 가능하세요?' },
            { en: 'Let’s grab coffee sometime next week.', ko: '다음 주에 커피 한잔해요.' },
            { en: 'Does two o’clock work for you?', ko: '2시 괜찮으세요?', tip: 'Does ~ work for you? = 시간이 괜찮아요?' },
            { en: 'I’ll send you a calendar invite.', ko: '캘린더 초대를 보내드릴게요.' }
          ],
          words: [
            { word: 'grab', meaning: '(가볍게) 하다, 먹다', example: 'Let’s grab lunch sometime.' },
            { word: 'sometime', meaning: '언젠가, 아무 때', example: 'Let’s meet sometime next week.' },
            { word: 'work for', meaning: '괜찮다, 맞다', example: 'Friday morning works for me.' },
            { word: 'calendar invite', meaning: '캘린더 초대', example: 'I’ll send a calendar invite.' },
            { word: 'free', meaning: '시간이 되는', example: 'Are you free tomorrow afternoon?' }
          ]
        }
      ]
    },
    {
      id: 'opinion', ko: '뉴스·오피니언', en: 'News & Opinion', level: 'B2', tone: '생각을 말하고, 반대 의견도 부드럽게 붙인다',
      goal: 'AI·재택근무·한국 디자인 같은 주제로 입장과 근거를 말한다.',
      scenarios: [
        {
          id: 'opinion-ai', title: 'AI and design jobs', ko: 'AI와 디자인 일자리', minutes: 15,
          situation: 'AI가 디자인 업무를 어떻게 바꾸는지, 자신의 경험을 붙여 의견을 말합니다.',
          warmup: ['How has AI changed your work?', 'Will AI replace designers?', 'What’s your honest take on it?'],
          patterns: [
            { en: 'I think AI will change the day-to-day work, but not the value of judgment.', ko: 'AI가 일상 업무는 바꾸겠지만 판단의 가치는 바꾸지 못할 거예요.' },
            { en: 'From my experience, tools don’t replace taste.', ko: '제 경험상 도구가 안목을 대신하지는 못해요.' },
            { en: 'On the other hand, it can cut the boring parts by half.', ko: '반면에 지루한 작업은 절반으로 줄여 줍니다.' },
            { en: 'I’m cautiously optimistic about where this is going.', ko: '이 흐름이 어디로 갈지는 조심스럽게 낙관하고 있습니다.', tip: 'cautiously optimistic = 조심스레 낙관적인' }
          ],
          words: [
            { word: 'judgment', meaning: '판단(력)', example: 'Good design still comes down to judgment.' },
            { word: 'replace', meaning: '대신하다', example: 'AI won’t replace taste.' },
            { word: 'taste', meaning: '안목, 취향', example: 'Tools can’t copy a designer’s taste.' },
            { word: 'on the other hand', meaning: '반면에', example: 'On the other hand, it saves a lot of time.' },
            { word: 'cautiously optimistic', meaning: '조심스레 낙관적인', example: 'I’m cautiously optimistic about the future.' },
            { word: 'tool', meaning: '도구', example: 'AI is just another tool in the workflow.' }
          ]
        },
        {
          id: 'opinion-wfh', title: 'Working from home is here to stay', ko: '재택근무 정착', minutes: 15,
          situation: '재택근무의 장단점에 대해 의견을 주고받습니다.',
          warmup: ['Do you prefer working from home?', 'What’s the downside of remote work?', 'Will offices disappear?'],
          patterns: [
            { en: 'There’s no one-size-fits-all answer to this.', ko: '이 문제에 만능 해답은 없어요.' },
            { en: 'For many people, home is where they do their best work.', ko: '많은 사람에게 집은 최고의 집중이 나오는 곳입니다.' },
            { en: 'That said, teams still need time together.', ko: '하지만 팀은 여전히 함께 보내는 시간이 필요합니다.' },
            { en: 'The key is flexibility, not the location itself.', ko: '핵심은 장소가 아니라 유연성입니다.' }
          ],
          words: [
            { word: 'one-size-fits-all', meaning: '만능의, 모두에게 맞는', example: 'There’s no one-size-fits-all solution.' },
            { word: 'that said', meaning: '하지만, 그렇긴 해도', example: 'That said, I still miss the office.' },
            { word: 'flexibility', meaning: '유연성', example: 'Flexibility matters more than location.' },
            { word: 'location', meaning: '장소', example: 'Location is less important now.' },
            { word: 'together', meaning: '함께', example: 'Teams need time together.' },
            { word: 'key', meaning: '핵심', example: 'The key is clear communication.' }
          ]
        },
        {
          id: 'opinion-kdesign', title: 'Korean design on the global stage', ko: '한국 디자인의 세계화', minutes: 15,
          situation: '한국 디자인의 강점과 과제를 이야기합니다.',
          warmup: ['What is Korean design known for?', 'How can Korean studios go global?', 'What’s one weakness you see?'],
          patterns: [
            { en: 'Korean design has a strong sense of typography and detail.', ko: '한국 디자인은 타이포그래피와 디테일에 대한 감각이 강합니다.' },
            { en: 'It’s becoming more visible overseas, and I think that’s about time.', ko: '해외에서 더 눈에 띄고 있고, 이제 그럴 때가 됐다고 봐요.' },
            { en: 'The challenge is to keep our identity while adapting to the market.', ko: '과제는 시장에 맞추면서 우리 정체성을 지키는 것입니다.' },
            { en: 'I’d like to see more Korean studios working globally.', ko: '더 많은 한국 스튜디오가 세계무대에서 일하는 걸 보고 싶습니다.' }
          ],
          words: [
            { word: 'typography', meaning: '타이포그래피', example: 'Korean design is strong in typography.' },
            { word: 'visible', meaning: '눈에 띄는', example: 'Korean studios are more visible overseas.' },
            { word: 'overseas', meaning: '해외에서', example: 'The brand is growing overseas.' },
            { word: 'identity', meaning: '정체성', example: 'Keep the identity while adapting.' },
            { word: 'adapt', meaning: '적응하다, 맞추다', example: 'We need to adapt to each market.' },
            { word: 'studio', meaning: '스튜디오', example: 'She runs a small design studio.' }
          ]
        }
      ]
    }
  ];

  window.ADULT_DATA = {
    appName: '뉴랑 전화영어',
    learner: { name: '한성', role: '15년 차 시니어 디자이너 · 1인 스튜디오 운영' },
    weekdays: WEEKDAYS,
    tracks: TRACKS,
    weekdayTrack: ['smalltalk', 'interview', 'critique', 'travel', 'meeting', 'smalltalk', 'opinion'],
    levels: [
      { id: 'B1', label: 'B1', desc: '문장 두세 개로 또렷하게' },
      { id: 'B2', label: 'B2', desc: '이유와 대안까지 말하기' },
      { id: 'C1', label: 'C1', desc: '뉘앙스와 설득까지' }
    ],
    speeds: [
      { id: 'slow', label: '천천히', rate: 0.82 },
      { id: 'normal', label: '보통', rate: 1.0 },
      { id: 'fast', label: '빠르게', rate: 1.15 }
    ],
    feedbackModes: [
      { id: 'end', label: '통화 후 몰아서', desc: '대화 흐름을 끊지 않고 끝난 뒤 교정' },
      { id: 'instant', label: '즉시 교정', desc: '틀린 문장은 그 자리에서 바로 고쳐 줌' },
      { id: 'line', label: '한 줄 교정', desc: '통화 중에는 힌트만, 교정은 한 줄씩' }
    ],
    lengths: [10, 15, 20],
    defaultSchedule: {
      days: [1, 3, 5],        /* 월·수·금 */
      time: '21:00',
      mins: 15,
      level: 'B2',
      speed: 'normal',
      feedback: 'end',
      trackMode: 'auto',
      goalPerWeek: 3,
      memo: ''
    }
  };
})();
