export interface OreQuestionItem {
  id: number;
  question: string;
  topic: string;
  category: 'Family & Education' | 'Health & Lifestyle' | 'Economy & Work' | 'Media & Culture' | 'Environment & Tech' | 'Society & Leadership';
  opinion: string;
  reason: string;
  example: string;
  fullAnswer: string;
  keyVocabulary: string[];
  examinerInsight: string;
}

export interface OreMarkerCategory {
  title: string;
  letter: 'O' | 'R' | 'E';
  meaning: string;
  color: string;
  badgeBg: string;
  borderCol: string;
  description: string;
  starters: string[];
  coachingTip: string;
}

export const ORE_MARKER_CATEGORIES: OreMarkerCategory[] = [
  {
    title: 'Opinion (O)',
    letter: 'O',
    meaning: 'Clear, Nuanced Stance',
    color: 'text-amber-400',
    badgeBg: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    borderCol: 'border-amber-500/40',
    description: 'Do not just give a simple "yes" or "no". Open with a sophisticated stance indicator that sets an analytical, academic register.',
    starters: [
      'In my opinion, ... is not fixed and can vary depending on ...',
      'Generally speaking, I think it is fair to say that ...',
      'Absolutely, I strongly believe that ...',
      "That's a tricky question. While I believe ..., I think ...",
      'In my view, ... is a balanced and varied ...',
      'I think it is a double-edged sword in this regard; it has ...',
      'I am firmly convinced that it is crucial to ...'
    ],
    coachingTip: 'Band 8+ candidates nuance their opinion by acknowledging complexity or conditions rather than stating blunt absolutes.'
  },
  {
    title: 'Reason (R)',
    letter: 'R',
    meaning: 'Societal & Causal Justification',
    color: 'text-sky-400',
    badgeBg: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
    borderCol: 'border-sky-500/40',
    description: 'Explain the mechanism or rationale behind your stance. Part 3 questions examine your ability to speak about society, psychology, and broader trends.',
    starters: [
      'This is because modern societies are increasingly moving away from ...',
      'This could be attributed to a number of factors, such as ...',
      'The pressures of a fast-paced, competitive culture, coupled with ...',
      'The vast disparity in ... seems unfair because ...',
      'On the one hand, ... offers ...; on the other hand, ...',
      'While individual choices are important, the overarching system must ...',
      'The main challenges often revolve around issues of ...'
    ],
    coachingTip: 'Use complex conjunctions ("attributable to", "coupled with", "whereas", "while") to show Band 8 Grammatical Range.'
  },
  {
    title: 'Example (E)',
    letter: 'E',
    meaning: 'Concrete Evidence & Case Study',
    color: 'text-emerald-400',
    badgeBg: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    borderCol: 'border-emerald-500/40',
    description: 'Ground your abstract reason in a tangible illustration: a public figure, a common observation, historical benchmark, or specific real-world case.',
    starters: [
      'For instance, in my own observation / family, ...',
      'A prime example would be someone like Steve Jobs / Nelson Mandela, who ...',
      'For example, you often see this trend in urban hubs where ...',
      'A good example of a healthy regime would be a plate of ...',
      'Take, for instance, contemporary corporate professionals who ...',
      'For instance, hand-woven textiles or handmade pottery exemplify ...'
    ],
    coachingTip: 'A great example prevents your answer from trailing off into vague generalities and signals natural paragraph closure.'
  }
];

export const ORE_SAMPLE_QUESTIONS: OreQuestionItem[] = [
  {
    id: 1,
    question: "In a typical family, who plays the leading role?",
    topic: "Family Dynamics & Gender Roles",
    category: "Family & Education",
    opinion: "In my opinion, the leading role in a family is not fixed and can be played by either the father or the mother, or even both, depending on the family's dynamics and cultural context.",
    reason: "This is because modern families are increasingly moving away from traditional gender roles. The person who is more capable, available, or has a stronger personality might naturally take the lead in decision-making and guidance.",
    example: "For instance, in my own family, my mother has always been the one to manage the finances and make important decisions about our education, while my father is the primary caregiver and offers emotional support. They share the leading role, but in different areas.",
    fullAnswer: "In my opinion, the leading role in a family is not fixed and can be played by either the father or the mother, or even both, depending on the family's dynamics and cultural context. This is because modern families are increasingly moving away from traditional gender roles. The person who is more capable, available, or has a stronger personality might naturally take the lead in decision-making and guidance. For instance, in my own family, my mother has always been the one to manage the finances and make important decisions about our education, while my father is the primary caregiver and offers emotional support. They share the leading role, but in different areas.",
    keyVocabulary: ["family dynamics", "cultural context", "traditional gender roles", "decision-making", "primary caregiver", "emotional support"],
    examinerInsight: "Notice how the candidate refuses to give a simplistic binary answer ('father' vs 'mother') and instead discusses evolving sociological dynamics."
  },
  {
    id: 2,
    question: "Should schools teach both arts and science?",
    topic: "Curriculum & Holistic Education",
    category: "Family & Education",
    opinion: "Absolutely, I strongly believe that schools should give equal importance to teaching both arts and science.",
    reason: "A balanced curriculum is crucial for the holistic development of a child. While science subjects develop critical thinking and problem-solving skills, the arts nurture creativity, emotional intelligence, and cultural awareness.",
    example: "For example, a student who excels in science but has no exposure to the arts might lack the innovative thinking required to make groundbreaking discoveries. Steve Jobs, for instance, often spoke about how his calligraphy classes influenced the design of Apple products.",
    fullAnswer: "Absolutely, I strongly believe that schools should give equal importance to teaching both arts and science. A balanced curriculum is crucial for the holistic development of a child. While science subjects develop critical thinking and problem-solving skills, the arts nurture creativity, emotional intelligence, and cultural awareness. For example, a student who excels in science but has no exposure to the arts might lack the innovative thinking required to make groundbreaking discoveries. Steve Jobs, for instance, often spoke about how his calligraphy classes influenced the design of Apple products.",
    keyVocabulary: ["balanced curriculum", "holistic development", "critical thinking", "emotional intelligence", "cultural awareness", "groundbreaking discoveries"],
    examinerInsight: "The Steve Jobs calligraphy example is high-scoring because it clearly bridges the gap between arts and science in a well-known real-world context."
  },
  {
    id: 3,
    question: "Do women pay more attention to their health than men?",
    topic: "Health Awareness & Gender Habits",
    category: "Health & Lifestyle",
    opinion: "Generally speaking, I think it's fair to say that women tend to be more proactive about their health compared to men.",
    reason: "This could be attributed to a number of factors. Women are often more engaged with the healthcare system due to reproductive health needs, and they may be more conditioned by society to be mindful of their bodies.",
    example: "For instance, you often see more women in gyms, yoga classes, and health food stores. Additionally, studies have shown that women are more likely to schedule regular check-ups with their doctors, whereas men might only go when they have a specific health problem.",
    fullAnswer: "Generally speaking, I think it's fair to say that women tend to be more proactive about their health compared to men. This could be attributed to a number of factors. Women are often more engaged with the healthcare system due to reproductive health needs, and they may be more conditioned by society to be mindful of their bodies. For instance, you often see more women in gyms, yoga classes, and health food stores. Additionally, studies have shown that women are more likely to schedule regular check-ups with their doctors, whereas men might only go when they have a specific health problem.",
    keyVocabulary: ["proactive", "attributed to", "reproductive health needs", "conditioned by society", "regular check-ups", "health-conscious"],
    examinerInsight: "Using cautious hedges ('Generally speaking', 'I think it's fair to say', 'could be attributed to') prevents over-generalization."
  },
  {
    id: 4,
    question: "Describe what you think is a healthy diet.",
    topic: "Nutrition & Dietary Balance",
    category: "Health & Lifestyle",
    opinion: "In my view, a healthy diet is a balanced and varied one that provides all the necessary nutrients for the body to function optimally.",
    reason: "It's not about completely cutting out certain food groups, but rather about moderation and making smart choices. A balanced diet ensures you get the right amount of proteins, carbohydrates, fats, vitamins, and minerals.",
    example: "A good example of a healthy meal would be a plate with a portion of grilled chicken or fish for protein, a serving of brown rice or quinoa for complex carbohydrates, and a colorful variety of vegetables for vitamins and minerals.",
    fullAnswer: "In my view, a healthy diet is a balanced and varied one that provides all the necessary nutrients for the body to function optimally. It's not about completely cutting out certain food groups, but rather about moderation and making smart choices. A balanced diet ensures you get the right amount of proteins, carbohydrates, fats, vitamins, and minerals. A good example of a healthy meal would be a plate with a portion of grilled chicken or fish for protein, a serving of brown rice or quinoa for complex carbohydrates, and a colorful variety of vegetables for vitamins and minerals.",
    keyVocabulary: ["function optimally", "moderation", "complex carbohydrates", "lean protein", "essential nutrients", "variety of vegetables"],
    examinerInsight: "The candidate provides a specific macro-nutrient breakdown (protein, complex carbs, vitamins) which demonstrates precise lexical resource."
  },
  {
    id: 5,
    question: "Do you think modern life gives people enough time for leisure?",
    topic: "Work-Life Balance & Technology",
    category: "Economy & Work",
    opinion: "I would say that for the most part, modern life does not provide people with sufficient time for leisure.",
    reason: "The pressures of a fast-paced, competitive work culture, coupled with the constant connectivity of technology, mean that many people find it difficult to switch off and relax.",
    example: "For example, many of my friends who work in corporate jobs often complain about having to answer work emails and calls even after office hours and on weekends. This blurring of boundaries between work and personal life leaves very little room for genuine leisure.",
    fullAnswer: "I would say that for the most part, modern life does not provide people with sufficient time for leisure. The pressures of a fast-paced, competitive work culture, coupled with the constant connectivity of technology, mean that many people find it difficult to switch off and relax. For example, many of my friends who work in corporate jobs often complain about having to answer work emails and calls even after office hours and on weekends. This blurring of boundaries between work and personal life leaves very little room for genuine leisure.",
    keyVocabulary: ["sufficient time", "competitive work culture", "constant connectivity", "blurring of boundaries", "genuine leisure", "switch off"],
    examinerInsight: "The phrase 'blurring of boundaries between work and personal life' is a classic Band 8.5/9.0 idiomatic collocation."
  },
  {
    id: 6,
    question: "Why do young people tend to waste money?",
    topic: "Youth Consumerism & Financial Literacy",
    category: "Economy & Work",
    opinion: "I believe that young people's tendency to waste money often stems from a combination of inexperience and societal pressures.",
    reason: "Many young adults are new to managing their own finances and may not have a full understanding of budgeting and saving. Additionally, they are often targeted by advertising and social media, which promote a culture of consumerism.",
    example: "For instance, a young person might be tempted to buy the latest smartphone or designer clothes to keep up with trends, even if they can't really afford it. They might prioritize immediate gratification over long-term financial security.",
    fullAnswer: "I believe that young people's tendency to waste money often stems from a combination of inexperience and societal pressures. Many young adults are new to managing their own finances and may not have a full understanding of budgeting and saving. Additionally, they are often targeted by advertising and social media, which promote a culture of consumerism. For instance, a young person might be tempted to buy the latest smartphone or designer clothes to keep up with trends, even if they can't really afford it. They might prioritize immediate gratification over long-term financial security.",
    keyVocabulary: ["stems from", "societal pressures", "budgeting and saving", "culture of consumerism", "immediate gratification", "financial security"],
    examinerInsight: "'Immediate gratification over long-term financial security' showcases sophisticated conceptual contrast."
  },
  {
    id: 7,
    question: "Should actors be paid more?",
    topic: "Income Disparity & Entertainment Industry",
    category: "Economy & Work",
    opinion: "That's a tricky question. While I believe that talented actors deserve to be well-compensated for their work, I think the exorbitant salaries that some top-tier actors receive are often unjustified.",
    reason: "The vast disparity in pay between A-list celebrities and other professionals, such as teachers or nurses, who arguably contribute more to society, seems unfair. The entertainment industry's pay scale is often driven by commercial success rather than intrinsic value.",
    example: "For example, a blockbuster movie star might earn millions of dollars for a single film, while a highly skilled theater actor who performs for years may struggle to make a living. This highlights the inequality within the profession itself.",
    fullAnswer: "That's a tricky question. While I believe that talented actors deserve to be well-compensated for their work, I think the exorbitant salaries that some top-tier actors receive are often unjustified. The vast disparity in pay between A-list celebrities and other professionals, such as teachers or nurses, who arguably contribute more to society, seems unfair. The entertainment industry's pay scale is often driven by commercial success rather than intrinsic value. For example, a blockbuster movie star might earn millions of dollars for a single film, while a highly skilled theater actor who performs for years may struggle to make a living. This highlights the inequality within the profession itself.",
    keyVocabulary: ["well-compensated", "exorbitant salaries", "top-tier actors", "vast disparity", "A-list celebrities", "intrinsic value", "blockbuster movie star"],
    examinerInsight: "Starting with 'That's a tricky question' allows natural thinking time while signaling that you appreciate ethical complexity."
  },
  {
    id: 8,
    question: "Is drama series popular in your country? Why?",
    topic: "Television & Escapism",
    category: "Media & Culture",
    opinion: "Yes, drama series are incredibly popular in my country.",
    reason: "I think the main reason for their popularity is that they offer a form of escapism and entertainment that is easily accessible. They often have compelling storylines and relatable characters that draw viewers in.",
    example: "For instance, historical dramas that depict our country's rich past are very popular, as are family-oriented dramas that explore everyday life and relationships. These shows often become a topic of conversation among friends and family, further boosting their popularity.",
    fullAnswer: "Yes, drama series are incredibly popular in my country. I think the main reason for their popularity is that they offer a form of escapism and entertainment that is easily accessible. They often have compelling storylines and relatable characters that draw viewers in. For instance, historical dramas that depict our country's rich past are very popular, as are family-oriented dramas that explore everyday life and relationships. These shows often become a topic of conversation among friends and family, further boosting their popularity.",
    keyVocabulary: ["incredibly popular", "form of escapism", "easily accessible", "compelling storylines", "relatable characters", "historical dramas", "topic of conversation"],
    examinerInsight: "'Form of escapism' and 'compelling storylines' are high-frequency C1/C2 descriptors for arts & media questions."
  },
  {
    id: 9,
    question: "What are the advantages and disadvantages of living in a big city?",
    topic: "Urbanization & Megacities",
    category: "Society & Leadership",
    opinion: "Living in a big city has both significant advantages and disadvantages, and the experience can vary greatly from person to person.",
    reason: "On the one hand, big cities offer more job opportunities, better educational institutions, and a vibrant cultural scene. On the other hand, they are often crowded, expensive, and can be quite stressful.",
    example: "For example, someone who is career-driven might thrive in a big city like London or New York, where they have access to a wide range of industries and networking opportunities. However, a person who values peace and quiet might find the constant noise and hustle and bustle of city life to be overwhelming.",
    fullAnswer: "Living in a big city has both significant advantages and disadvantages, and the experience can vary greatly from person to person. On the one hand, big cities offer more job opportunities, better educational institutions, and a vibrant cultural scene. On the other hand, they are often crowded, expensive, and can be quite stressful. For example, someone who is career-driven might thrive in a big city like London or New York, where they have access to a wide range of industries and networking opportunities. However, a person who values peace and quiet might find the constant noise and hustle and bustle of city life to be overwhelming.",
    keyVocabulary: ["significant advantages", "vibrant cultural scene", "career-driven", "networking opportunities", "hustle and bustle", "overwhelming"],
    examinerInsight: "The use of contrasting personas ('career-driven' vs 'values peace and quiet') is an elegant way to exemplify dual outcomes."
  },
  {
    id: 10,
    question: "How important is it for people to have a good work-life balance?",
    topic: "Occupational Health & Burnout",
    category: "Health & Lifestyle",
    opinion: "I believe that having a good work-life balance is not just important, but essential for a person's overall well-being.",
    reason: "Constantly being overworked and stressed can lead to burnout, which can have serious consequences for both mental and physical health. A good work-life balance allows people to recharge, pursue their hobbies, and spend quality time with their loved ones.",
    example: "For instance, a person who works long hours and has no time for themselves is more likely to suffer from health problems like anxiety and depression. In contrast, someone who makes time for activities they enjoy outside of work is likely to be more productive and motivated in their job.",
    fullAnswer: "I believe that having a good work-life balance is not just important, but essential for a person's overall well-being. Constantly being overworked and stressed can lead to burnout, which can have serious consequences for both mental and physical health. A good work-life balance allows people to recharge, pursue their hobbies, and spend quality time with their loved ones. For instance, a person who works long hours and has no time for themselves is more likely to suffer from health problems like anxiety and depression. In contrast, someone who makes time for activities they enjoy outside of work is likely to be more productive and motivated in their job.",
    keyVocabulary: ["overall well-being", "lead to burnout", "serious consequences", "spend quality time", "anxiety and depression", "productive and motivated"],
    examinerInsight: "Notice the intensifying syntactic progression: 'not just important, but essential'."
  },
  {
    id: 11,
    question: "Do you think that technology has made people more or less social?",
    topic: "Digital Connection & Social Isolation",
    category: "Environment & Tech",
    opinion: "I think technology is a double-edged sword in this regard; it has made us more connected in some ways, but less social in others.",
    reason: "While social media and messaging apps allow us to stay in touch with people from all over the world, they can also lead to a decline in face-to-face interaction. People may become more comfortable communicating through a screen than in person.",
    example: "For example, it's common to see a group of friends sitting together at a cafe, but each of them is engrossed in their own phone. They are physically together, but they are not truly interacting with each other. This is a clear example of how technology can create a sense of isolation.",
    fullAnswer: "I think technology is a double-edged sword in this regard; it has made us more connected in some ways, but less social in others. While social media and messaging apps allow us to stay in touch with people from all over the world, they can also lead to a decline in face-to-face interaction. People may become more comfortable communicating through a screen than in person. For example, it's common to see a group of friends sitting together at a cafe, but each of them is engrossed in their own phone. They are physically together, but they are not truly interacting with each other. This is a clear example of how technology can create a sense of isolation.",
    keyVocabulary: ["double-edged sword", "decline in face-to-face interaction", "engrossed in their own phone", "physically together", "sense of isolation"],
    examinerInsight: "'Double-edged sword' and 'engrossed in their own phone' are vivid, natural collocations that examiners look for."
  },
  {
    id: 12,
    question: "What are the benefits of learning a new language?",
    topic: "Cognitive Development & Cultural Horizon",
    category: "Family & Education",
    opinion: "In my opinion, the benefits of learning a new language are immense and go far beyond just being able to communicate with more people.",
    reason: "Learning a new language can improve your cognitive abilities, such as memory and problem-solving skills. It also opens up new cultural horizons and can enhance your travel experiences.",
    example: "For instance, if you learn Spanish, you can not only travel to Spain and Latin America with ease, but you can also enjoy Spanish literature, films, and music in their original form. This provides a much richer and more authentic cultural experience.",
    fullAnswer: "In my opinion, the benefits of learning a new language are immense and go far beyond just being able to communicate with more people. Learning a new language can improve your cognitive abilities, such as memory and problem-solving skills. It also opens up new cultural horizons and can enhance your travel experiences. For instance, if you learn Spanish, you can not only travel to Spain and Latin America with ease, but you can also enjoy Spanish literature, films, and music in their original form. This provides a much richer and more authentic cultural experience.",
    keyVocabulary: ["immense", "cognitive abilities", "cultural horizons", "authentic cultural experience", "original form"],
    examinerInsight: "Using specific cultural mediums ('literature, films, and music in their original form') provides substantial communicative weight."
  },
  {
    id: 13,
    question: "How has globalization affected different cultures around the world?",
    topic: "Cultural Globalization vs Homogenization",
    category: "Media & Culture",
    opinion: "I believe that globalization has had a profound and complex impact on cultures worldwide, with both positive and negative consequences.",
    reason: "On the one hand, it has led to a greater exchange of ideas, traditions, and art forms, which has enriched many cultures. On the other hand, it has also led to the homogenization of cultures, with Western culture, in particular, becoming dominant in many parts of the world.",
    example: "For example, you can now find McDonald's and Starbucks in almost every major city in the world. While this offers convenience and familiarity, it can also overshadow local cuisines and traditions. The challenge is to embrace the benefits of globalization while preserving cultural diversity.",
    fullAnswer: "I believe that globalization has had a profound and complex impact on cultures worldwide, with both positive and negative consequences. On the one hand, it has led to a greater exchange of ideas, traditions, and art forms, which has enriched many cultures. On the other hand, it has also led to the homogenization of cultures, with Western culture, in particular, becoming dominant in many parts of the world. For example, you can now find McDonald's and Starbucks in almost every major city in the world. While this offers convenience and familiarity, it can also overshadow local cuisines and traditions. The challenge is to embrace the benefits of globalization while preserving cultural diversity.",
    keyVocabulary: ["profound and complex impact", "exchange of ideas", "homogenization of cultures", "overshadow local cuisines", "preserving cultural diversity"],
    examinerInsight: "'Homogenization of cultures' is a classic Band 8+ academic term that directly addresses globalization topics."
  },
  {
    id: 14,
    question: "Do you think it's important for children to learn about environmental issues?",
    topic: "Ecological Education & Future Stewardship",
    category: "Environment & Tech",
    opinion: "Absolutely, I am convinced that it is crucial for children to be educated about environmental issues from a young age.",
    reason: "Children are the future custodians of our planet, and it is essential that they understand the importance of protecting the environment. Early education can instill in them a sense of responsibility and empower them to make sustainable choices in the future.",
    example: "For instance, schools can organize activities like tree planting, recycling drives, and nature walks to make learning about the environment more engaging. When children learn about the impact of pollution on wildlife, for example, they are more likely to develop a compassionate and eco-conscious mindset.",
    fullAnswer: "Absolutely, I am convinced that it is crucial for children to be educated about environmental issues from a young age. Children are the future custodians of our planet, and it is essential that they understand the importance of protecting the environment. Early education can instill in them a sense of responsibility and empower them to make sustainable choices in the future. For instance, schools can organize activities like tree planting, recycling drives, and nature walks to make learning about the environment more engaging. When children learn about the impact of pollution on wildlife, for example, they are more likely to develop a compassionate and eco-conscious mindset.",
    keyVocabulary: ["future custodians", "instill a sense of responsibility", "sustainable choices", "recycling drives", "eco-conscious mindset", "impact of pollution"],
    examinerInsight: "'Future custodians of our planet' and 'eco-conscious mindset' immediately signal upper-band Lexical Resource."
  },
  {
    id: 15,
    question: "What role do you think the government should play in promoting healthy lifestyles?",
    topic: "Public Health Legislation & Infrastructure",
    category: "Health & Lifestyle",
    opinion: "I believe the government has a significant role to play in promoting healthy lifestyles among its citizens.",
    reason: "While individual choices are important, the government can create an environment that makes it easier for people to be healthy. This can be done through policies that promote healthy eating, regular exercise, and access to quality healthcare.",
    example: "For example, the government can implement taxes on sugary drinks and junk food to discourage their consumption. They can also invest in public parks, cycling lanes, and sports facilities to encourage physical activity. These are concrete steps that can have a positive impact on public health.",
    fullAnswer: "I believe the government has a significant role to play in promoting healthy lifestyles among its citizens. While individual choices are important, the government can create an environment that makes it easier for people to be healthy. This can be done through policies that promote healthy eating, regular exercise, and access to quality healthcare. For example, the government can implement taxes on sugary drinks and junk food to discourage their consumption. They can also invest in public parks, cycling lanes, and sports facilities to encourage physical activity. These are concrete steps that can have a positive impact on public health.",
    keyVocabulary: ["significant role", "among its citizens", "implement taxes on sugary drinks", "discourage consumption", "cycling lanes", "concrete steps"],
    examinerInsight: "Distinguishing between 'individual choices' and 'state policy' demonstrates mature, analytical macro-thinking."
  },
  {
    id: 16,
    question: "How do you think social media has changed communication?",
    topic: "Social Media & Interpersonal Depth",
    category: "Media & Culture",
    opinion: "I think social media has fundamentally changed the way we communicate, making it faster and more widespread, but also more superficial in some ways.",
    reason: "Platforms like Facebook, Twitter, and Instagram allow us to share information and connect with people instantly, regardless of geographical barriers. However, the nature of communication on these platforms is often brief and image-focused, which can lack the depth of traditional forms of communication.",
    example: "For instance, people might share a photo of their meal on Instagram with a short caption, but this doesn't convey the same level of personal connection as a long letter or a face-to-face conversation. We are communicating more, but the quality of that communication has arguably declined.",
    fullAnswer: "I think social media has fundamentally changed the way we communicate, making it faster and more widespread, but also more superficial in some ways. Platforms like Facebook, Twitter, and Instagram allow us to share information and connect with people instantly, regardless of geographical barriers. However, the nature of communication on these platforms is often brief and image-focused, which can lack the depth of traditional forms of communication. For instance, people might share a photo of their meal on Instagram with a short caption, but this doesn't convey the same level of personal connection as a long letter or a face-to-face conversation. We are communicating more, but the quality of that communication has arguably declined.",
    keyVocabulary: ["fundamentally changed", "more superficial", "geographical barriers", "image-focused", "personal connection", "arguably declined"],
    examinerInsight: "'Communicating more, but the quality of that communication has arguably declined' is an outstanding closing observation."
  },
  {
    id: 17,
    question: "What are the challenges of living in a multicultural society?",
    topic: "Cultural Diversity & Social Friction",
    category: "Society & Leadership",
    opinion: "While living in a multicultural society can be a very enriching experience, it also presents a number of challenges.",
    reason: "The main challenges often revolve around issues of communication, cultural differences, and social integration. Misunderstandings can arise due to language barriers or different cultural norms and values.",
    example: "For example, in a multicultural workplace, different communication styles can lead to friction. A direct and assertive communication style, which is common in some cultures, might be perceived as rude or aggressive in others. Overcoming these challenges requires patience, understanding, and a willingness to learn from each other.",
    fullAnswer: "While living in a multicultural society can be a very enriching experience, it also presents a number of challenges. The main challenges often revolve around issues of communication, cultural differences, and social integration. Misunderstandings can arise due to language barriers or different cultural norms and values. For example, in a multicultural workplace, different communication styles can lead to friction. A direct and assertive communication style, which is common in some cultures, might be perceived as rude or aggressive in others. Overcoming these challenges requires patience, understanding, and a willingness to learn from each other.",
    keyVocabulary: ["enriching experience", "revolve around", "social integration", "cultural norms and values", "assertive communication", "perceived as rude"],
    examinerInsight: "Contrasting direct vs indirect communication styles in a workplace demonstrates highly relevant, practical knowledge."
  },
  {
    id: 18,
    question: "Do you think traditional crafts are still important in modern society?",
    topic: "Heritage Preservation & Artisan Production",
    category: "Media & Culture",
    opinion: "Yes, I strongly believe that traditional crafts continue to hold great importance in our modern, technology-driven society.",
    reason: "Traditional crafts are a vital part of our cultural heritage and provide a link to our past. They also represent a form of sustainable and mindful production that is often lost in mass-produced goods.",
    example: "For instance, hand-woven textiles or handmade pottery are not just beautiful objects; they also carry the stories and skills of generations of artisans. Supporting these crafts helps to preserve cultural traditions and provides a livelihood for skilled craftspeople.",
    fullAnswer: "Yes, I strongly believe that traditional crafts continue to hold great importance in our modern, technology-driven society. Traditional crafts are a vital part of our cultural heritage and provide a link to our past. They also represent a form of sustainable and mindful production that is often lost in mass-produced goods. For instance, hand-woven textiles or handmade pottery are not just beautiful objects; they also carry the stories and skills of generations of artisans. Supporting these crafts helps to preserve cultural traditions and provides a livelihood for skilled craftspeople.",
    keyVocabulary: ["technology-driven society", "cultural heritage", "sustainable and mindful production", "mass-produced goods", "hand-woven textiles", "livelihood for skilled craftspeople"],
    examinerInsight: "'Sustainable and mindful production vs mass-produced goods' links cultural heritage with modern environmental concepts."
  },
  {
    id: 19,
    question: "How can individuals contribute to protecting the environment?",
    topic: "Civic Environmental Action & Micro-Habits",
    category: "Environment & Tech",
    opinion: "I believe that individuals can make a significant contribution to protecting the environment through their daily choices and actions.",
    reason: "While large-scale government and corporate action is essential, the cumulative effect of individual actions can be very powerful. When millions of people make small changes in their lifestyle, it can lead to a significant reduction in our collective environmental footprint.",
    example: "For example, individuals can reduce their plastic consumption by using reusable bags and water bottles. They can also save energy by switching to energy-efficient appliances and using public transport instead of driving. These may seem like small actions, but they can make a big difference when adopted by many.",
    fullAnswer: "I believe that individuals can make a significant contribution to protecting the environment through their daily choices and actions. While large-scale government and corporate action is essential, the cumulative effect of individual actions can be very powerful. When millions of people make small changes in their lifestyle, it can lead to a significant reduction in our collective environmental footprint. For example, individuals can reduce their plastic consumption by using reusable bags and water bottles. They can also save energy by switching to energy-efficient appliances and using public transport instead of driving. These may seem like small actions, but they can make a big difference when adopted by many.",
    keyVocabulary: ["significant contribution", "cumulative effect", "collective environmental footprint", "reusable bags", "energy-efficient appliances"],
    examinerInsight: "'Cumulative effect of individual actions' and 'collective environmental footprint' are high-scoring collocations."
  },
  {
    id: 20,
    question: "What are the qualities of a good leader?",
    topic: "Leadership, Vision & Empathy",
    category: "Society & Leadership",
    opinion: "In my view, a good leader possesses a combination of strong vision, integrity, and the ability to inspire and empower others.",
    reason: "A leader needs to have a clear sense of direction and be able to articulate it to their team. They also need to be honest and trustworthy to gain the respect and confidence of their followers. Most importantly, a good leader is not a dictator, but someone who brings out the best in others.",
    example: "A great example of a good leader is Nelson Mandela. He had a clear vision of a democratic and equal South Africa, and he led his country through a difficult transition with immense courage and integrity. He inspired millions of people around the world with his message of forgiveness and reconciliation.",
    fullAnswer: "In my view, a good leader possesses a combination of strong vision, integrity, and the ability to inspire and empower others. A leader needs to have a clear sense of direction and be able to articulate it to their team. They also need to be honest and trustworthy to gain the respect and confidence of their followers. Most importantly, a good leader is not a dictator, but someone who brings out the best in others. A great example of a good leader is Nelson Mandela. He had a clear vision of a democratic and equal South Africa, and he led his country through a difficult transition with immense courage and integrity. He inspired millions of people around the world with his message of forgiveness and reconciliation.",
    keyVocabulary: ["strong vision and integrity", "inspire and empower", "clear sense of direction", "articulate it to their team", "immense courage and integrity", "forgiveness and reconciliation"],
    examinerInsight: "Using a globally recognized statesman like Nelson Mandela with specific historical traits (reconciliation, transition) provides unassailable exemplification."
  }
];
