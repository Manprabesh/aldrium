const normalizedData = [
  {
    "id": "1-exploring-casual_conversations",
    "mainGroup": "1",
    "category": "Exploring",
    "subCategory": "Exploring",
    "label": "Casual conversations",
    "normalized": "casual conversations informal talks social interaction",
    "embeddingText": "User interested in casual conversations and informal social interactions under exploring"
  },
  {
    "id": "1-exploring-philosophical_talks",
    "mainGroup": "1",
    "category": "Exploring",
    "subCategory": "Exploring",
    "label": "Philosophical talks",
    "normalized": "philosophy deep thinking abstract discussions meaning of life",
    "embeddingText": "User interested in philosophical discussions and deep thinking under exploring"
  },
  {
    "id": "1-exploring-life_styles",
    "mainGroup": "1",
    "category": "Exploring",
    "subCategory": "Exploring",
    "label": "Life styles",
    "normalized": "lifestyle habits daily routines ways of living",
    "embeddingText": "User interested in lifestyle habits and ways of living under exploring"
  },
  {
    "id": "1-exploring-comfort_zone",
    "mainGroup": "1",
    "category": "Exploring",
    "subCategory": "Exploring",
    "label": "Expanding comfort zone",
    "normalized": "self growth stepping out of comfort zone personal challenges",
    "embeddingText": "User interested in personal growth by expanding comfort zone under exploring"
  },

  {
    "id": "1-discovery-new_perspectives",
    "mainGroup": "1",
    "category": "Exploring",
    "subCategory": "Discovery",
    "label": "New perspectives",
    "normalized": "different viewpoints new perspectives diverse thinking",
    "embeddingText": "User interested in discovering new perspectives and diverse viewpoints"
  },
  {
    "id": "1-discovery-cultural_exchange",
    "mainGroup": "1",
    "category": "Exploring",
    "subCategory": "Discovery",
    "label": "Cultural exchange",
    "normalized": "culture exchange traditions global interaction",
    "embeddingText": "User interested in cultural exchange and learning global traditions"
  },
  {
    "id": "1-discovery-random_topics",
    "mainGroup": "1",
    "category": "Exploring",
    "subCategory": "Discovery",
    "label": "Random topics",
    "normalized": "open discussions diverse topics general conversations",
    "embeddingText": "User interested in open discussions on diverse topics"
  },
  {
    "id": "1-discovery-deep_dives",
    "mainGroup": "1",
    "category": "Exploring",
    "subCategory": "Discovery",
    "label": "Deep dives",
    "normalized": "in depth discussions detailed exploration topics",
    "embeddingText": "User interested in deep and detailed exploration of topics"
  },

  {
    "id": "2-connection-deep_friendships",
    "mainGroup": "2",
    "category": "Connection",
    "subCategory": "Connection",
    "label": "Deep friendships",
    "normalized": "strong friendships emotional bonding trust long term friendship",
    "embeddingText": "User interested in building deep friendships and emotional bonds"
  },
  {
    "id": "2-connection-emotional_support",
    "mainGroup": "2",
    "category": "Connection",
    "subCategory": "Connection",
    "label": "Emotional support",
    "normalized": "mental support empathy emotional care understanding",
    "embeddingText": "User interested in emotional support and empathetic connections"
  },
  {
    "id": "2-connection-shared_values",
    "mainGroup": "2",
    "category": "Connection",
    "subCategory": "Connection",
    "label": "Shared values",
    "normalized": "shared beliefs morals values compatibility",
    "embeddingText": "User interested in meaningful relationships with shared values"
  },
  {
    "id": "2-connection-long_term_bonds",
    "mainGroup": "2",
    "category": "Connection",
    "subCategory": "Connection",
    "label": "Long-term bonds",
    "normalized": "long term friendship emotional connection trust",
    "embeddingText": "User interested in building long term emotional bonds"
  },

  {
    "id": "2-community-support_groups",
    "mainGroup": "2",
    "category": "Community",
    "subCategory": "Community",
    "label": "Support groups",
    "normalized": "support community mental support help groups",
    "embeddingText": "User interested in supportive communities and groups"
  },
  {
    "id": "2-community-like_minded_circles",
    "mainGroup": "2",
    "category": "Community",
    "subCategory": "Community",
    "label": "Like-minded circles",
    "normalized": "similar people common interests communities",
    "embeddingText": "User interested in joining like minded social circles"
  },
  {
    "id": "2-community-mentorship",
    "mainGroup": "2",
    "category": "Community",
    "subCategory": "Community",
    "label": "Mentorship",
    "normalized": "guidance mentorship learning career growth",
    "embeddingText": "User interested in mentorship and guided growth"
  },
  {
    "id": "2-community-collaborative_projects",
    "mainGroup": "2",
    "category": "Community",
    "subCategory": "Community",
    "label": "Collaborative projects",
    "normalized": "team projects collaboration teamwork building together",
    "embeddingText": "User interested in collaborative and team based projects"
  },
  {
    "id": "3-network-cofounder",
    "mainGroup": "3",
    "category": "Network",
    "subCategory": "Network",
    "label": "Cofounder",
    "normalized": "startup cofounder business partner entrepreneurship",
    "embeddingText": "User interested in finding a startup cofounder or business partner"
  },
  {
    "id": "3-network-business_brainstorming",
    "mainGroup": "3",
    "category": "Network",
    "subCategory": "Network",
    "label": "Business brainstorming",
    "normalized": "business ideas brainstorming startup ideas innovation",
    "embeddingText": "User interested in brainstorming business ideas and innovation"
  }, {
    "id": "3-network-study_buddy",
    "mainGroup": "3",
    "category": "Network",
    "subCategory": "Network",
    "label": "Study buddy",
    "normalized": "study partner accountability learning together",
    "embeddingText": "User interested in finding a study buddy for learning together"
  },
  {
    "id": "3-network-accountability_partner",
    "mainGroup": "3",
    "category": "Network",
    "subCategory": "Network",
    "label": "Accountability partner",
    "normalized": "discipline productivity accountability consistency",
    "embeddingText": "User interested in accountability and productivity partnerships"
  },

  {
    "id": "3-professional-career_growth",
    "mainGroup": "3",
    "category": "Professional",
    "subCategory": "Professional",
    "label": "Career growth",
    "normalized": "career development professional growth opportunities",
    "embeddingText": "User interested in professional career growth"
  },
  {
    "id": "3-professional-industry_peers",
    "mainGroup": "3",
    "category": "Professional",
    "subCategory": "Professional",
    "label": "Industry peers",
    "normalized": "professional networking industry experts peers",
    "embeddingText": "User interested in networking with industry peers"
  },
  {
    "id": "3-professional-freelance_collabs",
    "mainGroup": "3",
    "category": "Professional",
    "subCategory": "Professional",
    "label": "Freelance collabs",
    "normalized": "freelance collaboration projects remote work",
    "embeddingText": "User interested in freelance collaborations and remote projects"
  },
  {
    "id": "3-professional-startup_ecosystem",
    "mainGroup": "3",
    "category": "Professional",
    "subCategory": "Professional",
    "label": "Startup ecosystem",
    "normalized": "startup founders entrepreneurship innovation ecosystem",
    "embeddingText": "User interested in startups and entrepreneurship ecosystem"
  },

  {
    "id": "4-relationships-dating",
    "mainGroup": "4",
    "category": "Relationships",
    "subCategory": "Relationships",
    "label": "Dating",
    "normalized": "romantic dating relationships partner connection",
    "embeddingText": "User interested in dating and romantic relationships"
  },
  {
    "id": "4-relationships-companionship",
    "mainGroup": "4",
    "category": "Relationships",
    "subCategory": "Relationships",
    "label": "Companionship",
    "normalized": "companionship emotional support togetherness",
    "embeddingText": "User interested in companionship and emotional connection"
  },
  {
    "id": "4-relationships-casual_hangouts",
    "mainGroup": "4",
    "category": "Relationships",
    "subCategory": "Relationships",
    "label": "Casual hangouts",
    "normalized": "casual meetups social hangouts friendship",
    "embeddingText": "User interested in casual social hangouts and meetups"
  },
  {
    "id": "4-relationships-friendship_first",
    "mainGroup": "4",
    "category": "Relationships",
    "subCategory": "Relationships",
    "label": "Friendship first",
    "normalized": "friendship trust connection before relationship",
    "embeddingText": "User interested in friendship before romantic relationships"
  },

  {
    "id": "4-growth-self_improvement",
    "mainGroup": "4",
    "category": "Personal Growth",
    "subCategory": "Personal Growth",
    "label": "Self-improvement",
    "normalized": "self improvement personal development growth mindset",
    "embeddingText": "User interested in self improvement and personal development"
  }, {
    "id": "4-growth-healthy_habits",
    "mainGroup": "4",
    "category": "Personal Growth",
    "subCategory": "Personal Growth",
    "label": "Healthy habits",
    "normalized": "fitness routines healthy lifestyle discipline",
    "embeddingText": "User interested in building healthy habits and routines"
  },
  {
    "id": "4-growth-mindfulness",
    "mainGroup": "4",
    "category": "Personal Growth",
    "subCategory": "Personal Growth",
    "label": "Mindfulness",
    "normalized": "mindfulness meditation awareness mental clarity",
    "embeddingText": "User interested in mindfulness and mental clarity"
  },
  {
    "id": "4-growth-work_life_balance",
    "mainGroup": "4",
    "category": "Personal Growth",
    "subCategory": "Personal Growth",
    "label": "Work-life balance",
    "normalized": "balance productivity mental health lifestyle",
    "embeddingText": "User interested in maintaining work life balance"
  },

  {
    "id": "5-creative-music_podcasts",
    "mainGroup": "5",
    "category": "Creative",
    "subCategory": "Creative",
    "label": "Music & Podcasts",
    "normalized": "music podcasts audio content entertainment",
    "embeddingText": "User interested in music and podcasts as hobbies"
  },
  {
    "id": "5-creative-art_design",
    "mainGroup": "5",
    "category": "Creative",
    "subCategory": "Creative",
    "label": "Art & Design",
    "normalized": "art creativity design visual expression",
    "embeddingText": "User interested in art and creative design"
  },
  {
    "id": "5-creative-writing_poetry",
    "mainGroup": "5",
    "category": "Creative",
    "subCategory": "Creative",
    "label": "Writing & Poetry",
    "normalized": "writing storytelling poetry creativity",
    "embeddingText": "User interested in writing poetry and storytelling"
  },
  {
    "id": "5-creative-photography",
    "mainGroup": "5",
    "category": "Creative",
    "subCategory": "Creative",
    "label": "Photography",
    "normalized": "photography visual content camera creativity",
    "embeddingText": "User interested in photography and visual creativity"
  },

  {
    "id": "5-lifestyle-travel",
    "mainGroup": "5",
    "category": "Lifestyle",
    "subCategory": "Lifestyle",
    "label": "Travel & Adventure",
    "normalized": "travel adventure exploration trips outdoor activities",
    "embeddingText": "User interested in travel and adventure experiences"
  },
  {
    "id": "5-lifestyle-gaming",
    "mainGroup": "5",
    "category": "Lifestyle",
    "subCategory": "Lifestyle",
    "label": "Gaming",
    "normalized": "gaming esports video games multiplayer entertainment",
    "embeddingText": "User interested in gaming and esports entertainment"
  },
  {
    "id": "5-lifestyle-food_cooking",
    "mainGroup": "5",
    "category": "Lifestyle",
    "subCategory": "Lifestyle",
    "label": "Food & Cooking",
    "normalized": "food cooking recipes culinary lifestyle",
    "embeddingText": "User interested in cooking food and culinary experiences"
  },
  {
    "id": "5-lifestyle-books_literature",
    "mainGroup": "5",
    "category": "Lifestyle",
    "subCategory": "Lifestyle",
    "label": "Books & Literature",
    "normalized": "books reading literature novels learning",
    "embeddingText": "User interested in books literature and reading"
  },

  
  {
    "id": "6-tech-ai_ml",
    "mainGroup": "6",
    "category": "Tech",
    "subCategory": "Tech",
    "label": "AI & Machine Learning",
    "normalized": "artificial intelligence machine learning deep learning models",
    "embeddingText": "User interested in artificial intelligence and machine learning within technology"
  },
  {
    "id": "6-tech-web_development",
    "mainGroup": "6",
    "category": "Tech",
    "subCategory": "Tech",
    "label": "Web Development",
    "normalized": "frontend backend fullstack websites programming",
    "embeddingText": "User interested in web development and software engineering"
  },
  {
    "id": "6-tech-cybersecurity",
    "mainGroup": "6",
    "category": "Tech",
    "subCategory": "Tech",
    "label": "Cybersecurity",
    "normalized": "security ethical hacking networking privacy systems",
    "embeddingText": "User interested in cybersecurity and digital security"
  },
  {
    "id": "6-tech-open_source",
    "mainGroup": "6",
    "category": "Tech",
    "subCategory": "Tech",
    "label": "Open Source",
    "normalized": "open source collaboration github software community",
    "embeddingText": "User interested in open source software collaboration"
  },
  {
    "id": "6-innovation-startups_vc",
    "mainGroup": "6",
    "category": "Innovation",
    "subCategory": "Innovation",
    "label": "Startups & VC",
    "normalized": "startups venture capital entrepreneurship funding business growth",
    "embeddingText": "User interested in startups, venture capital, and business growth"
  },
  {
    "id": "6-innovation-product_design",
    "mainGroup": "6",
    "category": "Innovation",
    "subCategory": "Innovation",
    "label": "Product Design",
    "normalized": "ui ux product thinking design systems",
    "embeddingText": "User interested in product design and user experience"
  },
  {
    "id": "6-innovation-blockchain_web3",
    "mainGroup": "6",
    "category": "Innovation",
    "subCategory": "Innovation",
    "label": "Blockchain & Web3",
    "normalized": "blockchain crypto decentralized web3 smart contracts",
    "embeddingText": "User interested in blockchain technology and web3 innovation"
  },
  {
    "id": "6-innovation-future_of_work",
    "mainGroup": "6",
    "category": "Innovation",
    "subCategory": "Innovation",
    "label": "Future of Work",
    "normalized": "remote work automation digital transformation ai future",
    "embeddingText": "User interested in the future of work and digital transformation"
  }
]

export default normalizedData