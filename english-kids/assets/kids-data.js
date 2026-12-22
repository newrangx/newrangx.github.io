/* 한사랑 전화영어 — 커리큘럼 데이터
   2026-12-22 제작 · 초등학교 4학년(10세) 기준 A1~A2
   요일 번호: 0=일, 1=월, 2=화, 3=수, 4=목, 5=금, 6=토 */
(function () {
  'use strict';

  var WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

  var TOPICS = [
    {
      id: 'school', weekday: 1, emoji: '🏫', ko: '학교 생활', en: 'My School Day', level: 'A1',
      goal: '학교에서 있었던 일과 좋아하는 과목을 영어로 말해요.',
      situation: '피클 선생님이 오늘 학교에서 어땠는지 물어봐요. 시간표, 좋아하는 과목, 급식 이야기를 나눠요.',
      expressions: [
        { en: 'My favorite subject is art.', ko: '내가 제일 좋아하는 과목은 미술이에요.', tip: 'favorite 뒤에 명사를 붙여요.' },
        { en: 'We have P.E. on Thursday.', ko: '목요일에 체육이 있어요.', tip: '요일 앞에는 on을 써요.' },
        { en: 'School starts at nine.', ko: '학교는 9시에 시작해요.', tip: '시각 앞에는 at을 써요.' },
        { en: 'I eat lunch with my friends.', ko: '친구들과 점심을 먹어요.', tip: 'with = ~와 함께' },
        { en: 'My classroom is on the second floor.', ko: '우리 교실은 2층에 있어요.', tip: '층은 second, third처럼 서수로 말해요.' }
      ],
      words: [
        { word: 'subject', meaning: '과목', example: 'My favorite subject is science.' },
        { word: 'assembly', meaning: '조회, 전체 모임', example: 'We have an assembly on Monday.' },
        { word: 'cafeteria', meaning: '급식실', example: 'The cafeteria is next to the gym.' },
        { word: 'homework', meaning: '숙제', example: 'I do my homework after dinner.' },
        { word: 'classmate', meaning: '반 친구', example: 'Minji is my classmate.' }
      ]
    },
    {
      id: 'food', weekday: 2, emoji: '🍕', ko: '좋아하는 음식', en: 'My Favorite Food', level: 'A1',
      goal: '좋아하는 음식과 맛을 영어로 표현해요.',
      situation: '오늘은 좋아하는 음식과 싫어하는 음식, 그리고 맛을 말해요. 피클 선생님이 “What’s your favorite food?”이라고 물어봐요.',
      expressions: [
        { en: 'I like pizza with cheese.', ko: '치즈가 들어간 피자를 좋아해요.', tip: 'with = ~가 들어간' },
        { en: 'It’s a little spicy.', ko: '조금 매워요.', tip: 'a little = 조금' },
        { en: 'I don’t like onions.', ko: '양파는 싫어해요.', tip: 'don’t like = 싫어해요' },
        { en: 'Can I have some water, please?', ko: '물 좀 주시겠어요?', tip: 'Can I have ~, please? 공손한 부탁' },
        { en: 'My mom makes the best kimchi.', ko: '우리 엄마가 만드는 김치가 제일 맛있어요.', tip: 'make = 만들다' }
      ],
      words: [
        { word: 'spicy', meaning: '매운', example: 'This soup is too spicy.' },
        { word: 'sweet', meaning: '단', example: 'I want something sweet.' },
        { word: 'sour', meaning: '신', example: 'The lemon is very sour.' },
        { word: 'delicious', meaning: '맛있는', example: 'This pizza is delicious.' },
        { word: 'snack', meaning: '간식', example: 'I have a snack after school.' }
      ]
    },
    {
      id: 'hobby', weekday: 3, emoji: '🎨', ko: '취미와 놀이', en: 'My Hobbies', level: 'A1',
      goal: '좋아하는 놀이와 잘하는 것을 영어로 말해요.',
      situation: '방과 후에 무엇을 하는지, 무엇을 잘하는지 이야기해요.',
      expressions: [
        { en: 'I like drawing cartoons.', ko: '만화 그리는 걸 좋아해요.', tip: 'like 뒤에는 동사+ing' },
        { en: 'I play soccer after school.', ko: '방과 후에 축구를 해요.', tip: 'after school = 방과 후에' },
        { en: 'I’m good at Lego.', ko: '레고를 잘해요.', tip: 'be good at = ~을 잘하다' },
        { en: 'What do you do in your free time?', ko: '시간이 날 때 뭐 해요?', tip: 'free time = 자유 시간' },
        { en: 'Let’s play together!', ko: '같이 놀자!', tip: 'Let’s + 동사원형' }
      ],
      words: [
        { word: 'hobby', meaning: '취미', example: 'Drawing is my hobby.' },
        { word: 'draw', meaning: '그리다', example: 'I draw animals every day.' },
        { word: 'practice', meaning: '연습하다', example: 'I practice piano on Fridays.' },
        { word: 'together', meaning: '함께', example: 'Let’s build it together.' },
        { word: 'free time', meaning: '자유 시간', example: 'I read books in my free time.' }
      ]
    },
    {
      id: 'animal', weekday: 4, emoji: '🐼', ko: '동물', en: 'Amazing Animals', level: 'A2',
      goal: '좋아하는 동물의 생김새와 특징을 영어로 말해요.',
      situation: '좋아하는 동물이 무엇인지, 어떻게 생겼는지, 무엇을 잘하는지 이야기해요.',
      expressions: [
        { en: 'My favorite animal is a panda.', ko: '내가 좋아하는 동물은 판다예요.', tip: 'animal 뒤에는 a panda로 받아요.' },
        { en: 'It has long ears.', ko: '귀가 길어요.', tip: 'it has = ~가 있다' },
        { en: 'Dogs are very friendly.', ko: '개들은 아주 다정해요.', tip: '복수는 are' },
        { en: 'It likes eating bamboo.', ko: '대나무 먹는 걸 좋아해요.', tip: 'like eating = 먹는 걸 좋아하다' },
        { en: 'I want to see a real tiger.', ko: '진짜 호랑이를 보고 싶어요.', tip: 'want to + 동사원형' }
      ],
      words: [
        { word: 'panda', meaning: '판다', example: 'The panda is eating bamboo.' },
        { word: 'friendly', meaning: '다정한, 친절한', example: 'My dog is very friendly.' },
        { word: 'bamboo', meaning: '대나무', example: 'Pandas love bamboo.' },
        { word: 'feather', meaning: '깃털', example: 'The bird has blue feathers.' },
        { word: 'turtle', meaning: '거북이', example: 'The turtle walks very slowly.' }
      ]
    },
    {
      id: 'travel', weekday: 5, emoji: '🚆', ko: '여행·주말 계획', en: 'Weekend Plans', level: 'A2',
      goal: '주말에 갈 곳과 할 일을 영어로 말해요.',
      situation: '이번 주말에 어디에 갈지, 무엇을 할지, 어떻게 가는지 이야기해요.',
      expressions: [
        { en: 'I’m going to the zoo this Saturday.', ko: '이번 토요일에 동물원에 갈 거예요.', tip: 'be going to = ~할 예정' },
        { en: 'We will visit my grandma.', ko: '할머니 댁에 갈 거예요.', tip: 'will = ~할 거예요' },
        { en: 'How long does it take?', ko: '얼마나 걸려요?', tip: '걸리는 시간을 물을 때' },
        { en: 'Let’s take the subway.', ko: '지하철 타자.', tip: 'take the subway = 지하철을 타다' },
        { en: 'I want to go to the beach.', ko: '바다에 가고 싶어요.', tip: 'want to go to + 장소' }
      ],
      words: [
        { word: 'weekend', meaning: '주말', example: 'I play with my dad on the weekend.' },
        { word: 'zoo', meaning: '동물원', example: 'We went to the zoo last month.' },
        { word: 'subway', meaning: '지하철', example: 'I take the subway to school.' },
        { word: 'ticket', meaning: '표', example: 'How much is a ticket?' },
        { word: 'beach', meaning: '바다, 해변', example: 'Let’s go to the beach in summer.' }
      ]
    },
    {
      id: 'diary', weekday: 6, emoji: '🌤️', ko: '일기·날씨', en: 'My Day and Weather', level: 'A2',
      goal: '오늘 날씨와 오늘 한 일을 일기처럼 말해요.',
      situation: '오늘 날씨가 어땠는지, 아침부터 무엇을 했는지 차례대로 이야기해요.',
      expressions: [
        { en: 'It’s sunny and warm today.', ko: '오늘은 맑고 따뜻해요.', tip: '날씨는 It’s + 형용사' },
        { en: 'I woke up at seven.', ko: '7시에 일어났어요.', tip: 'wake up의 과거는 woke up' },
        { en: 'I played with my friend.', ko: '친구와 놀았어요.', tip: 'play의 과거는 played' },
        { en: 'It was so much fun.', ko: '정말 재미있었어요.', tip: 'was = am/is의 과거' },
        { en: 'Tomorrow will be cloudy.', ko: '내일은 흐릴 거예요.', tip: 'will be + 날씨' }
      ],
      words: [
        { word: 'weather', meaning: '날씨', example: 'How is the weather today?' },
        { word: 'cloudy', meaning: '흐린', example: 'It is cloudy in the morning.' },
        { word: 'wake up', meaning: '일어나다', example: 'I wake up at seven.' },
        { word: 'breakfast', meaning: '아침 식사', example: 'I eat breakfast with my family.' },
        { word: 'yesterday', meaning: '어제', example: 'Yesterday was my birthday.' }
      ]
    },
    {
      id: 'freetalk', weekday: 0, emoji: '💬', ko: '자유 대화', en: 'Free Talk', level: 'A2',
      goal: '이번 주에 기억에 남는 일을 자유롭게 말해요.',
      situation: '이번 주에 제일 좋았던 일, 새로 배운 것, 다음 주에 하고 싶은 것을 이야기해요.',
      expressions: [
        { en: 'The best thing was my art class.', ko: '제일 좋았던 건 미술 시간이었어요.', tip: 'The best thing was ~' },
        { en: 'I learned a new word.', ko: '새 단어를 배웠어요.', tip: 'learn의 과거는 learned' },
        { en: 'Can you say it again, please?', ko: '다시 한 번 말해 줄래요?', tip: '다시 말해 달라고 공손히 부탁해요.' },
        { en: 'I want to try again next week.', ko: '다음 주에 다시 해 보고 싶어요.', tip: 'try again = 다시 해 보다' },
        { en: 'I don’t know this word.', ko: '이 단어를 모르겠어요.', tip: '모를 때 그냥 이렇게 말해요.' }
      ],
      words: [
        { word: 'remember', meaning: '기억하다', example: 'I remember your birthday.' },
        { word: 'best', meaning: '가장 좋은', example: 'This is the best day ever.' },
        { word: 'again', meaning: '다시', example: 'Please say it again.' },
        { word: 'next week', meaning: '다음 주', example: 'See you next week.' },
        { word: 'story', meaning: '이야기', example: 'Tell me a funny story.' }
      ]
    }
  ];

  window.KIDS_DATA = {
    appName: '한사랑 전화영어',
    student: { name: '한사랑', grade: '초등 4학년', age: 10 },
    weekdays: WEEKDAYS,
    topics: TOPICS,
    levels: [
      { id: 'easy', label: '쉬움', desc: '짧은 문장, 천천히' },
      { id: 'normal', label: '보통', desc: '두세 문장 연결' },
      { id: 'challenge', label: '도전', desc: '이유까지 말하기' }
    ],
    lengths: [5, 10, 15],
    defaultSchedule: {
      days: [2, 4, 6],        /* 화·목·토 */
      time: '19:30',
      mins: 10,
      level: 'easy',
      topicMode: 'auto',
      memo: ''
    }
  };
})();
