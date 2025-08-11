

import { Landmark, Point, LandmarkSegment, GuessingTask, Task, DirectionStep, PronunciationTask, PronunciationSentence, TooltipDefinition } from './types';

export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 650;

export const TOOLTIP_DEFINITIONS: TooltipDefinition[] = [
    {
        regex: /How can I get to the [\w\s?]+/i,
        explanation: {
            en: "This is a polite and common way to ask for directions to a specific location.",
            vi: "Đây là một cách lịch sự và phổ biến để hỏi đường đến một địa điểm cụ thể."
        }
    },
    {
        regex: /(?:She|He) wants to go to the [\w\s]+/i,
        explanation: {
            en: "This phrase expresses a desire or intention to visit a location. For example, 'She wants to go to the zoo' means the zoo is her destination.",
            vi: "Cụm từ này thể hiện mong muốn hoặc ý định đến thăm một địa điểm. Ví dụ, 'She wants to go to the zoo' có nghĩa là sở thú là điểm đến của cô ấy."
        }
    },
    {
        regex: /Turn (?:left|right) on [\w\s]+/i,
        explanation: {
            en: "This command tells someone to change direction at an intersection onto a specific street. 'Turn left' means to go to the left side, and 'Turn right' means to go to the right side.",
            vi: "Lệnh này yêu cầu ai đó đổi hướng tại một giao lộ để đi vào một con đường cụ thể. 'Turn left' có nghĩa là rẽ trái, và 'Turn right' có nghĩa là rẽ phải."
        }
    },
    {
        regex: /Go straight/i,
        explanation: {
            en: "This command means to continue moving forward without turning.",
            vi: "Lệnh này có nghĩa là tiếp tục đi thẳng về phía trước mà không rẽ."
        }
    },
    {
        regex: /It's next to the [\w\s]+/i,
        explanation: {
            en: "Use this phrase to say that two places are side-by-side on the same city block, without any streets between them.",
            vi: "Sử dụng cụm từ này để nói rằng hai địa điểm nằm cạnh nhau trên cùng một dãy phố, không có con đường nào xen giữa."
        }
    },
    {
        regex: /It's behind the [\w\s]+/i,
        explanation: {
            en: "Use this to describe something located at the back of another object. On a map, this often means on the same block but further away from the main street.",
            vi: "Sử dụng cụm từ này để mô tả một thứ gì đó nằm ở phía sau một vật thể khác. Trên bản đồ, điều này thường có nghĩa là trên cùng một khu nhà nhưng xa đường chính hơn."
        }
    },
    {
        regex: /It's on the corner of [\w\s]+ and [\w\s]+/i,
        explanation: {
            en: "This tells you a place is located exactly where two streets cross or meet.",
            vi: "Điều này cho bạn biết một địa điểm nằm ngay tại nơi hai con đường cắt nhau hoặc gặp nhau."
        }
    },
     {
        regex: /It's on the corner [\w\s]+ street/i,
        explanation: {
            en: "This tells you a place is located where two streets cross or meet. This is another way of saying 'on the corner of...'",
            vi: "Điều này cho bạn biết một địa điểm nằm ở nơi hai con đường cắt nhau. Đây là một cách nói khác của 'on the corner of...'"
        }
    },
    {
        regex: /It's between the [\w\s]+ and the [\w\s]+/i,
        explanation: {
            en: "Use this when a place is located in the middle, with one place on its left and another on its right.",
            vi: "Sử dụng cụm từ này khi một địa điểm nằm ở giữa, với một địa điểm ở bên trái và một địa điểm khác ở bên phải."
        }
    },
    {
        regex: /It's across (?:from|form) the [\w\s]+/i,
        explanation: {
            en: "This means a place is on the opposite side of the street from another place.",
            vi: "Điều này có nghĩa là một địa điểm nằm ở phía đối diện của con đường so với một địa điểm khác."
        }
    },
    {
        regex: /I'm sorry\. I don't know where it is/i,
        explanation: {
            en: "This is a polite way to say you cannot give directions or answer a question about a location.",
            vi: "Đây là một cách lịch sự để nói rằng bạn không thể chỉ đường hoặc trả lời câu hỏi về một địa điểm."
        }
    }
];

export const AUDIO_URLS: Record<string, string> = {
  // Guessing Game Prompts
  "She loves the crocodiles and the monkeys": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Guess/She%20loves%20the%20crocodiles%20and%20the%20monkeys.mp3",
  "He likes to see his favorite soccer team": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Guess/He%20likes%20to%20see%20his%20favorite%20soccer%20team.mp3",
  "She has a new bathing suit": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Guess/She%20has%20a%20new%20bathing%20suit_.mp3",
  "She wants to buy some new clothes": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Guess/She%20wants%20to%20buy%20some%20new%20clothes.mp3",
  "He wants to read some books": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Guess/He%20wants%20to%20read%20some%20books.mp3",

  // Dialogue Mode Prompts
  "Can you help me?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Guess/Can%20you%20help%20me.mp3",
  "Where's the Bakery?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20Bakery.mp3",
  "Where's the Book Store?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20Book%20Store.mp3",
  "Where's the Drugstore?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20Drugstore.mp3",
  "Where's the Hospital?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20Hospital.mp3",
  "Where's the Mall?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20Mall.mp3",
  "Where's the Movie Theater?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20Movie%20Theater.mp3",
  "Where's the Museum?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20Museum.mp3",
  "Where's the Park?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20Park.mp3",
  "Where's the Police Station?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20Police%20Station.mp3",
  "Where's the Post Office?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20Post%20Office.mp3",
  "Where's the Restaurant?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20Restaurant.mp3",
  "Where's the School?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20School.mp3",
  "Where's the Stadium?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20Stadium.mp3",
  "Where's the Supermarket?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20Supermarket.mp3",
  "Where's the Swimming Pool?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20Swimming%20Pool.mp3",
  "Where's the Toy Store?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20Toy%20Store.mp3",
  "Where's the Train Station?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20Train%20Station.mp3",
  "Where's the Zoo?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Where/Where's%20the%20Zoo.mp3",

  // Explorer Challenge Prompts
  "How can I get to the Bakery?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20Bakery.mp3",
  "How can I get to the Book Store?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20Book%20Store.mp3",
  "How can I get to the Drugstore?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20Drugstore.mp3",
  "How can I get to the Hospital?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20Hospital.mp3",
  "How can I get to the Mall?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20Mall.mp3",
  "How can I get to the Movie Theater?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20Movie%20Theater.mp3",
  "How can I get to the Museum?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20Museum.mp3",
  "How can I get to the Park?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20Park.mp3",
  "How can I get to the Police Station?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20Police%20Station.mp3",
  "How can I get to the Post Office?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20Post%20Office.mp3",
  "How can I get to the Restaurant?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20Restaurant.mp3",
  "How can I get to the School?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20School.mp3",
  "How can I get to the Stadium?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20Stadium.mp3",
  "How can I get to the Supermarket?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20Supermarket.mp3",
  "How can I get to the Swimming Pool?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20Swimming%20Pool.mp3",
  "How can I get to the Toy Store?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20Toy%20Store.mp3",
  "How can I get to the Train Station?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20Train%20Station.mp3",
  "How can I get to the Zoo?": "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/How/How%20can%20I%20get%20to%20the%20Zoo.mp3",

  // Describe and Guess Questions
  "You can send letters here.": "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/You%20can%20send%20letters%20here.mp3",
  "You can see a doctor here.": "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/You%20can%20see%20a%20doctor%20here.mp3",
  "You can buy food and drinks here.": "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/You%20can%20buy%20food%20and%20drinks%20here.mp3",
  "You can buy bread and cakes here.": "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/You%20can%20buy%20bread%20and%20cakes%20here.mp3",
  "You can take a train here.": "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/You%20can%20take%20a%20train%20here.mp3",
  "You can get medicine here.": "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/You%20can%20get%20medicine%20here.mp3",
  "You can watch movies here.": "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/You%20can%20watch%20movies%20here.mp3",
  "You can see paintings here.": "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/You%20can%20see%20paintings%20here.mp3",
  "You can eat food here.": "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/You%20can%20eat%20food%20here.mp3",
  "You can buy toys here.": "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/You%20can%20buy%20toys%20here.mp3",
  "You can see a police officer here.": "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/You%20can%20see%20a%20police%20.mp3",
  "You can play on a swing here.": "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/You%20can%20play%20on%20a%20swing%20here.mp3",
};

export const DIRECTIONS_GUIDE_DATA: Record<string, DirectionStep[]> = {
    "Museum": [
        { text: "Turn left on Summer Street.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/how_can_i_get_to_the_museum/Turn%20left%20on%20Summer%20Street.mp3" },
        { text: "Go straight.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/how_can_i_get_to_the_museum/Go%20straight.mp3" },
        { text: "Turn right on Spring Street.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/how_can_i_get_to_the_museum/Turn%20right%20on%20Spring%20Street.mp3" },
        { text: "It's next to the mall.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/how_can_i_get_to_the_museum/It's%20next%20to%20the%20mall.mp3" },
    ],
    "Restaurant": [
        { text: "Go straight on Green Street.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/how_can_i_get_to_the_restaurant/Go%20straight%20on%20Green%20Street.mp3" },
        { text: "Turn right on Middle Street.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/how_can_i_get_to_the_restaurant/Turn%20right%20on%20Middle%20Street.mp3" },
        { text: "Turn left on Black Street.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/how_can_i_get_to_the_restaurant/Turn%20left%20on%20Black%20Street.mp3" },
        { text: "It's next to the swimming pool.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/how_can_i_get_to_the_restaurant/It's%20next%20to%20the%20swimming%20pool.mp3" },
    ],
    "School": [
        { text: "Go straight on Green Street.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/how_can_i_get_to_the_school/Go%20straight%20on%20Green%20Street.mp3" },
        { text: "Turn left on Middle Street.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/how_can_i_get_to_the_school/Turn%20left%20on%20Middle%20Street.mp3" },
        { text: "It's on the corner of Middle Street and Second Avenue.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/how_can_i_get_to_the_school/It's%20on%20the%20corner%20of%20Middle%20Street%20and%20Second%20Avenue..mp3" },
    ],
    "Zoo": [
        { text: "Turn left on Summer Street.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/how_can_i_get_to_the_zoo/Turn%20left%20on%20Summer%20Street.mp3" },
        { text: "Go straight on to Summer Street.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/how_can_i_get_to_the_zoo/Go%20straight%20on%20to%20Summer%20Street.mp3" },
        { text: "Turn right on Second Avenue.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/how_can_i_get_to_the_zoo/Turn%20right%20on%20Second%20Avenue.mp3" },
        { text: "It's next to the book store.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/how_can_i_get_to_the_zoo/It's%20next%20to%20the%20book%20store.mp3" },
    ]
};

const DIRECTIONS_PRONUNCIATION_DATA: PronunciationTask[] = Object.entries(DIRECTIONS_GUIDE_DATA).map(([landmarkName, steps]) => ({
    question: `How can I get to the ${landmarkName}?`,
    answerSentences: steps.map(step => ({ text: step.text, audioUrl: step.audioUrl }))
}));

const GUESSING_PRONUNCIATION_DATA: PronunciationTask[] = [
    {
        question: "She loves the crocodiles and the monkeys",
        answerSentences: [{ text: "She wants to go to the zoo", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Guess/She%20wants%20to%20go%20to%20the%20zoo.mp3" }]
    },
    {
        question: "He likes to see his favorite soccer team",
        answerSentences: [{ text: "He wants to go to the stadium", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Guess/He%20wants%20to%20go%20to%20the%20stadium.mp3" }]
    },
    {
        question: "She has a new bathing suit",
        answerSentences: [{ text: "She wants to go to the swimming pool", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Guess/She%20wants%20to%20go%20to%20the%20swimming%20pool.mp3" }]
    },
    {
        question: "She wants to buy some new clothes",
        answerSentences: [{ text: "She wants to go to the mall", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Guess/She%20wants%20to%20go%20to%20the%20mall.mp3" }]
    },
    {
        question: "He wants to read some books",
        answerSentences: [{ text: "He wants to go to the library", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/Guess/He%20wants%20to%20go%20to%20the%20library.mp3" }]
    }
];

const DIALOGUE_PRONUNCIATION_DATA: PronunciationTask[] = [
    {
        question: "Dialogue: Asking for Help",
        answerSentences: [
            { text: "Speaker 1: Can you help me?", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/can_for_requests_and_offers/Can%20you%20help%20me.mp3" },
            { text: "Speaker 2: Yes, of course. How can I help?", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/can_for_requests_and_offers/Yes%20of%20course%20How%20can%20i%20help.mp3" },
            { text: "Speaker 1: Where's the park?", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/can_for_requests_and_offers/Where's%20the%20park.mp3" },
            { text: "Speaker 2: It's behind the hospital.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/can_for_requests_and_offers/It's%20behind%20the%20hospital.mp3" },
            { text: "Speaker 1: Where's the toy store?", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/can_for_requests_and_offers/where's%20the%20toy%20store.mp3" },
            { text: "Speaker 2: It's between the hospital and the supermarket.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/can_for_requests_and_offers/It's%20between%20the%20hospital%20and%20the%20supermarket.mp3" },
            { text: "Speaker 1: Where's the museum?", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/can_for_requests_and_offers/where's%20the%20musesum.mp3" },
            { text: "Speaker 2: It's next to the mall.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/can_for_requests_and_offers/It's%20next%20to%20the%20mall.mp3" },
            { text: "Speaker 1: Where's the movie theater?", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/can_for_requests_and_offers/where's%20the%20movie%20theater.mp3" },
            { text: "Speaker 2: It's across from the supermarket.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/can_for_requests_and_offers/It's%20across%20form%20the%20supermarket.mp3" },
            { text: "Speaker 1: Where's the drugstore?", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/can_for_requests_and_offers/where's%20the%20drugstore.mp3" },
            { text: "Speaker 2: It's on the corner of Black Street. It's next to the bakery.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/can_for_requests_and_offers/It's%20on%20the%20corner%20Black%20street.It's%20next%20to%20the%20bakery.mp3" },
            { text: "Speaker 1: Can you help me find the train station?", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/can_for_requests_and_offers/can%20you%20help%20me%20find%20the%20train%20station.mp3" },
            { text: "Speaker 2: I'm sorry. I don't know where it is.", audioUrl: "https://raw.githubusercontent.com/klamts/flashcard-library/main/decks/audio/can_for_requests_and_offers/I'm%20sorry.I%20don't%20know%20where%20it%20is.mp3" },
        ]
    }
];

const DESCRIBE_AND_GUESS_PRONUNCIATION_DATA: PronunciationTask[] = [
    {
        question: "You can send letters here.",
        answerSentences: [{ text: "It's a post office.", audioUrl: "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/It’s%20a%20post%20office.mp3" }]
    },
    {
        question: "You can see a doctor here.",
        answerSentences: [{ text: "It's a hospital.", audioUrl: "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/It’s%20a%20hospital..mp3" }]
    },
    {
        question: "You can buy food and drinks here.",
        answerSentences: [{ text: "It's a supermarket.", audioUrl: "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/It’s%20a%20supermarket..mp3" }]
    },
    {
        question: "You can buy bread and cakes here.",
        answerSentences: [{ text: "It's a bakery.", audioUrl: "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/It’s%20a%20bakery.mp3" }]
    },
    {
        question: "You can take a train here.",
        answerSentences: [{ text: "It's a train station.", audioUrl: "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/It’s%20a%20train%20station.mp3" }]
    },
    {
        question: "You can get medicine here.",
        answerSentences: [{ text: "It's a drugstore.", audioUrl: "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/It’s%20a%20drugstore.mp3" }]
    },
    {
        question: "You can watch movies here.",
        answerSentences: [{ text: "It's a movie theater.", audioUrl: "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/t’s%20a%20movie%20theater.mp3" }]
    },
    {
        question: "You can see paintings here.",
        answerSentences: [{ text: "It's a museum.", audioUrl: "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/It’s%20a%20museum.mp3" }]
    },
    {
        question: "You can eat food here.",
        answerSentences: [{ text: "It's a restaurant.", audioUrl: "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/It’s%20a%20restaurant.mp3" }]
    },
    {
        question: "You can buy toys here.",
        answerSentences: [{ text: "It's a toy store.", audioUrl: "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/It’s%20a%20toy%20store.mp3" }]
    },
    {
        question: "You can see a police officer here.",
        answerSentences: [{ text: "It's a police station.", audioUrl: "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/It’s%20a%20police%20station.mp3" }]
    },
    {
        question: "You can play on a swing here.",
        answerSentences: [{ text: "It's a park.", audioUrl: "https://github.com/klamts/flashcard-library/raw/main/decks/audio/describe_and_guess/It’s%20a%20park.mp3" }]
    },
];


export const PRONUNCIATION_DATA: PronunciationTask[] = [
    { type: 'title', question: 'Giving Directions' },
    ...DIRECTIONS_PRONUNCIATION_DATA,
    { type: 'title', question: 'Guess the Intention' },
    ...GUESSING_PRONUNCIATION_DATA,
    { type: 'title', question: 'Sample Dialogues' },
    ...DIALOGUE_PRONUNCIATION_DATA,
    { type: 'title', question: 'Describe and Guess' },
    ...DESCRIBE_AND_GUESS_PRONUNCIATION_DATA,
];


export const LANDMARKS: Landmark[] = [
  { name: 'Start', position: { x: 10, y: 70 } },
  { name: 'Stadium', position: { x: 20, y: 25 } }, 
  { name: 'Mall', position: { x: 30, y: 25 } },
  { name: 'Museum', position: { x: 40, y: 25 } },

  { name: 'Train Station', position: { x: 75, y: 10 } },
  { name: 'Post Office', position: { x: 85, y: 10 } },
  
  { name: 'School', position: { x: 58, y: 48 } },
  { name: 'Police Station', position: { x: 48, y: 48 } },

  { name: 'Book Store', position: { x: 80, y: 48 } },
  { name: 'Zoo', position: { x: 88, y: 48 } },
  
  { name: 'Hospital', position: { x: 58, y: 83 } }, 
  { name: 'Toy Store', position: { x: 48, y: 83 } },
  { name: 'Supermarket', position: { x: 38, y: 83 } },

  { name: 'Swimming Pool', position: { x: 88, y: 83 } },
  { name: 'Restaurant', position: { x: 78, y: 83 } }, 
  
  { name: 'Movie Theater', position: { x: 38, y: 95 } }, 
  { name: 'Bakery', position: { x: 48, y: 95 } },
  { name: 'Drugstore', position: { x: 58, y: 95 } },

  { name: 'Park', position: { x: 58, y: 75 } }, // On the same block as the hospital
];

export const GUESSING_GAME_DATA: GuessingTask[] = [
  { prompt: "She loves the crocodiles and the monkeys", answer: "she wants to go to the zoo", landmarkName: "Zoo" },
  { prompt: "He likes to see his favorite soccer team", answer: "he wants to go to the stadium", landmarkName: "Stadium" },
  { prompt: "She has a new bathing suit", answer: "she wants to go to the swimming pool", landmarkName: "Swimming Pool" },
  { prompt: "She wants to buy some new clothes", answer: "she wants to go to the mall", landmarkName: "Mall" },
  { prompt: "He wants to read some books", answer: "he wants to go to the book store", landmarkName: "Book Store" }
];

export const LANDMARK_SEGMENTS: LandmarkSegment[] = [
    { landmarkName: 'Train Station', street: 'Main Street', between: ['First Street', 'High Street'] },
    { landmarkName: 'Post Office', street: 'Main Street', between: ['First Street', 'High Street'] },
    { landmarkName: 'Stadium', street: 'Spring Street', between: ['Summer Street', 'Middle Street'] },
    { landmarkName: 'Stadium', street: 'Summer Street', between: ['Spring Street', 'Second Avenue'] },
    { landmarkName: 'Mall', street: 'Spring Street', between: ['Summer Street', 'Middle Street'] },
    { landmarkName: 'Museum', street: 'Spring Street', between: ['Summer Street', 'Middle Street'] },
    { landmarkName: 'School', street: 'Second Avenue', between: ['Summer Street', 'Middle Street'] },
    { landmarkName: 'School', street: 'Middle Street', between: ['Spring Street', 'Second Avenue'] },
    { landmarkName: 'Police Station', street: 'Second Avenue', between: ['Summer Street', 'Middle Street'] },
    { landmarkName: 'Police Station', street: 'Middle Street', between: ['Spring Street', 'Second Avenue'] },
    { landmarkName: 'Book Store', street: 'Sunny Street', between: ['Middle Street', 'High Street'] },
    { landmarkName: 'Zoo', street: 'Sunny Street', between: ['Middle Street', 'High Street'] },
    { landmarkName: 'Hospital', street: 'Black Street', between: ['Summer Street', 'Middle Street'] },
    { landmarkName: 'Hospital', street: 'Middle Street', between: ['Second Avenue', 'Black Street'] },
    { landmarkName: 'Toy Store', street: 'Black Street', between: ['Summer Street', 'Middle Street'] },
    { landmarkName: 'Supermarket', street: 'Black Street', between: ['Summer Street', 'Middle Street'] },
    { landmarkName: 'Movie Theater', street: 'Black Street', between: ['Summer Street', 'Middle Street'] },
    { landmarkName: 'Bakery', street: 'Black Street', between: ['Summer Street', 'Middle Street'] },
    { landmarkName: 'Drugstore', street: 'Black Street', between: ['Summer Street', 'Middle Street'] },
    { landmarkName: 'Park', street: 'Green Street', between: ['Summer Street', 'Middle Street'] },
    { landmarkName: 'Swimming Pool', street: 'Black Street', between: ['Middle Street', 'High Street'] },
    { landmarkName: 'Swimming Pool', street: 'High Street', between: ['Sunny Street', 'Black Street'] },
    { landmarkName: 'Restaurant', street: 'Black Street', between: ['Middle Street', 'High Street'] },
];


export const TREES: Point[] = [
    { x: 8, y: 22 }, { x: 15, y: 22 }, { x: 35, y: 18 },
    { x: 55, y: 20 }, { x: 75, y: 18 }, { x: 88, y: 22 },
    { x: 15, y: 80 }, { x: 40, y: 78 }, { x: 83, y: 78 },
    { x: 55, y: 96 }, { x: 75, y: 96 },
    { x: 35, y: 40 }, { x: 80, y: 40 }, { x: 48, y: 65 },
    { x: 5, y: 50 }, { x: 5, y: 90 },
];


export const STREETS = {
  // Horizontal
  MAIN_STREET: { y: 15 },
  GREEN_STREET: { y: 70 },
  SECOND_AVENUE: { y: 55 },
  SPRING_STREET: { y: 30 },
  SUNNY_STREET: { y: 55 },
  BLACK_STREET: { y: 90 },
  // Vertical
  FIRST_STREET: { x: 65 },
  SUMMER_STREET: { x: 25 },
  MIDDLE_STREET: { x: 65 },
  HIGH_STREET: { x: 95 },
};

export const MAP_DATA_FOR_AI = {
  landmarks: LANDMARKS,
  streets: {
    horizontal: [
      { name: 'Main Street', y: 15 },
      { name: 'Spring Street', y: 30 },
      { name: 'Second Avenue', y: 55 },
      { name: 'Sunny Street', y: 55 }, // Sunny and Second are connected
      { name: 'Green Street', y: 70 },
      { name: 'Black Street', y: 90 },
    ],
    vertical: [
      { name: 'Summer Street', x: 25 },
      { name: 'First Street', x: 65 },
      { name: 'Middle Street', x: 65 },
      { name: 'High Street', x: 95 },
    ]
  },
  intersections: [
    { streets: ['Main Street', 'First Street'], position: {x: 65, y: 15}},
    { streets: ['Main Street', 'High Street'], position: {x: 95, y: 15}},
    { streets: ['Spring Street', 'Summer Street'], position: {x: 25, y: 30}},
    { streets: ['Spring Street', 'First Street', 'Middle Street'], position: {x: 65, y: 30}},
    { streets: ['Second Avenue', 'Summer Street'], position: {x: 25, y: 55}},
    { streets: ['Second Avenue', 'Middle Street', 'Sunny Street'], position: {x: 65, y: 55}},
    { streets: ['Sunny Street', 'High Street'], position: {x: 95, y: 55}},
    { streets: ['Green Street', 'Summer Street'], position: {x: 25, y: 70}},
    { streets: ['Green Street', 'Middle Street'], position: {x: 65, y: 70}},
    { streets: ['Black Street', 'Middle Street'], position: {x: 65, y: 90}},
    // New intersections added by user request
    { streets: ['Spring Street', 'High Street'], position: { x: 95, y: 30 } },
    { streets: ['Green Street', 'High Street'], position: { x: 95, y: 70 } },
    { streets: ['Black Street', 'Summer Street'], position: { x: 25, y: 90 } },
    { streets: ['Black Street', 'High Street'], position: { x: 95, y: 90 } },
  ]
};