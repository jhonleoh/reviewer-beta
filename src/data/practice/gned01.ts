import { type PracticeSet, QuestionType } from "./types"; // Assuming 'types.ts' exists as in the example

export const artsAppreciationPractice: PracticeSet = {
  subjectId: "gned01",
  title: "Arts Appreciation",
  description: "Practice Only - Mas mag focus sa Flashcard.",
  questions: [
    {
        id: "gned01-q1",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "The term 'Humanities' is derived from the Latin word\n'Humanitas', which primarily emphasizes the:",
        options: [
          "economic and political structures of human societies",
          "scientific study of human anatomy",
          "cultivation of refined qualities associated with being human",
          "technological advancements of human civilizations"
        ],
        correctAnswer: 2, // C
        explanation: "Humanities, stemming from 'Humanitas', focuses on developing human\nqualities such as being civilized, cultured, and refined."
      },
      {
        id: "gned01-q2",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Which of the following best describes the 'formal object' of\nHumanities as a study?",
        options: [
          "critical interpretation of literary texts",
          "cultivation of creativity and appreciation",
          "analysis of historical artifacts",
          "understanding philosophical arguments"
        ],
        correctAnswer: 1, // B
        explanation: "The formal object of Humanities is centered around fostering creativity and\naesthetic appreciation, unlike its material object which is 'artwork'."
      },
      {
        id: "gned01-q3",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "If Humanities explores the 'powers or capacities' characteristic of\nhuman beings, which field aligns most closely with this description?",
        options: [
          "botany",
          "astronomy",
          "geology",
          "linguistics"
        ],
        correctAnswer: 3, // D
        explanation: "Linguistics, the study of language, directly engages with a uniquely human\ncapacity – the ability to communicate and structure thought through language,\na core focus of Humanities."
      },
      {
        id: "gned01-q4",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Which of the following disciplines is LEAST likely to be considered\nwithin the scope of Humanities?",
        options: [
          "philosophy",
          "sociology",
          "theoretical physics",
          "history"
        ],
        correctAnswer: 2, // C
        explanation: "While sociology can overlap with humanities, and philosophy and history are\ncore disciplines, theoretical physics, with its focus on natural laws and the\nphysical universe, is generally outside the scope of Humanities."
      },
      {
        id: "gned01-q5",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Understanding historical context through Humanities primarily\nhelps us to:",
        options: [
          "predict future events with certainty",
          "invalidate modern perspectives",
          "appreciate the significance of the past for the present",
          "disconnect from past traditions"
        ],
        correctAnswer: 2, // C
        explanation: "Humanities emphasizes understanding history to illuminate its relevance and\nimpact on the present, fostering a deeper connection with our current\ncircumstances."
      },
      {
        id: "gned01-q6",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Studying Humanities is argued to foster a 'global perspective'.\nHow does it primarily achieve this?",
        options: [
          "by ignoring cultural differences",
          "through the knowledge of diverse world cultures",
          "by focusing solely on Western cultures",
          "by promoting a single cultural viewpoint"
        ],
        correctAnswer: 1, // B
        explanation: "Humanities promotes a global perspective by exposing individuals to a wide\narray of world cultures, fostering understanding and appreciation for diverse\nviewpoints."
      },
      {
        id: "gned01-q7",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Which characteristic of dance distinguishes it most significantly\nfrom other art forms within the Humanities?",
        options: [
          "its reliance on visual aesthetics",
          "its capacity for storytelling",
          "its use of musical accompaniment",
          "its direct use of the human body as a medium"
        ],
        correctAnswer: 3, // D
        explanation: "Dance is unique in its immediate and direct use of the human body as the\nprimary medium of expression, unlike visual or auditory arts."
      },
      {
        id: "gned01-q8",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "The 'aesthetic aspect' of art is best described as:",
        options: [
          "the historical significance of an artwork",
          "the monetary value of an artwork",
          "the forms and psychological forms that make something art",
          "the technical skill required to create an artwork"
        ],
        correctAnswer: 2, // C
        explanation: "Aesthetics in art refers to the elements that contribute to its artistic nature,\nencompassing forms and psychological impact rather than just monetary or\nhistorical aspects."
      },
      {
        id: "gned01-q9",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Why is 'creativity and appreciation' considered the 'formal object'\nof studying Humanities, particularly in the context of art?",
        options: [
          "because it primarily concerns historical documentation of artworks",
          "because it focuses on the financial aspects of art",
          "because it centers on developing understanding and value for art itself",
          "because it aims to develop skills for art production only"
        ],
        correctAnswer: 2, // C
        explanation: "The 'formal object' highlights the goal of Humanities to cultivate an intrinsic\nunderstanding and value for art, extending beyond mere skill acquisition or\nfinancial considerations."
      },
      {
        id: "gned01-q10",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Which of the following is NOT explicitly mentioned as a branch\nof Humanities?",
        options: [
          "chemistry",
          "music",
          "philosophy",
          "literature"
        ],
        correctAnswer: 0, // A
        explanation: "Literature, music, and philosophy are core branches of Humanities. Chemistry,\nas a natural science, falls outside this scope."
      },
      {
        id: "gned01-q11",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Art is defined as the expression or application of human creative\nskill and imagination. What is the PRIMARY purpose of this\nexpression?",
        options: [
          "to confuse and challenge viewers",
          "to serve a strictly functional purpose",
          "to accurately replicate nature",
          "to be appreciated for beauty or emotional power"
        ],
        correctAnswer: 3, // D
        explanation: "Art's primary purpose is to evoke appreciation, whether through aesthetic\nbeauty or emotional resonance, setting it apart from purely functional or\nimitative endeavors."
      },
      {
        id: "gned01-q12",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Creativity in art is best described as:",
        options: [
          "avoiding emotional expression",
          "strictly adhering to traditional techniques",
          "the use of imagination to produce original ideas",
          "the ability to copy existing artworks"
        ],
        correctAnswer: 2, // C
        explanation: "Creativity in art fundamentally involves using imagination to generate novel\nand original ideas, in contrast to mere replication or rigid adherence to norms."
      },
      {
        id: "gned01-q13",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Imagination, in the context of art, refers to:",
        options: [
          "the faculty of forming new ideas or images of external objects not present\nto the senses",
          "the process of logical reasoning and analysis",
          "the ability to perfectly recall sensory experiences",
          "the skill of accurately depicting reality"
        ],
        correctAnswer: 0, // A
        explanation: "Imagination in art is the capacity to create mental images, ideas, or concepts\nthat are not directly based on immediate sensory input, enabling creation of the\nnovel and unseen."
      },
      {
        id: "gned01-q14",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Expression in art primarily involves:",
        options: [
          "creating works that are universally understood",
          "focusing solely on technical skill",
          "hiding personal feelings and thoughts",
          "the process of making known one's thoughts or feelings"
        ],
        correctAnswer: 3, // D
        explanation: "Expression, a core component of art, is about conveying personal thoughts and\nemotions, making them accessible through the artwork."
      },
      {
        id: "gned01-q15",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Which of the following is LEAST related to the concept of\n'creativity' in art?",
        options: [
          "replication",
          "innovation",
          "originality",
          "resourcefulness"
        ],
        correctAnswer: 0, // A
        explanation: "Creativity emphasizes innovation, originality, and resourcefulness. Replication\nor copying opposes the essence of creative expression."
      },
      {
        id: "gned01-q16",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "The assumption that 'Art is Universal' suggests that:",
        options: [
          "art should be understood in the same way by everyone",
          "art must adhere to a single standard of beauty",
          "art exists in every culture and generation",
          "art is only valuable if it is ancient"
        ],
        correctAnswer: 2, // C
        explanation: "'Art is Universal' means art is a constant human endeavor across all places and\ntimes, not that its interpretation or value is uniform."
      },
      {
        id: "gned01-q17",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "The cultural assumption of art implies that:",
        options: [
          "art transcends cultural boundaries entirely",
          "art should aim to create a universal culture",
          "culture is irrelevant to the creation and interpretation of art",
          "art is shaped by and reflects cultural values, traditions, and beliefs"
        ],
        correctAnswer: 3, // D
        explanation: "The cultural assumption of art highlights art's deep connection to culture,\nserving as a medium for expressing and embodying cultural identity."
      },
      {
        id: "gned01-q18",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "The statement 'Art is NOT nature' primarily means:",
        options: [
          "nature cannot be beautiful",
          "art is created by humans, not found naturally",
          "nature is superior to art",
          "art should never depict natural subjects"
        ],
        correctAnswer: 1, // B
        explanation: "'Art is NOT nature' emphasizes that art is a product of human creation and\nintention, distinguishing it from naturally occurring phenomena."
      },
      {
        id: "gned01-q19",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "When we say 'Art involves experience', we are referring to:",
        options: [
          "purely the technical process of creating art",
          "only the artist's personal experiences",
          "ignoring the observer's interpretation",
          "the interaction between the artist, the artwork, and the observer's\nexperience"
        ],
        correctAnswer: 3, // D
        explanation: "'Art involves experience' underlines the dynamic relationship between the artist’s\ncreation and the observer's active engagement and interpretation."
      },
      {
        id: "gned01-q20",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Considering 'Art as a form of Creation', which element is most\nindispensable for an artist?",
        options: [
          "historical knowledge",
          "financial resources",
          "technical skill",
          "creativity"
        ],
        correctAnswer: 3, // D
        explanation: "For art to be a form of creation, creativity is paramount, as it is the driving force\nbehind original artistic production and expression."
      },
      {
        id: "gned01-q21",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Personal functions of art are considered difficult to explain\nbecause:",
        options: [
          "they are purely biological",
          "they are not important",
          "they vary greatly from person to person",
          "they are too obvious to discuss"
        ],
        correctAnswer: 2, // C
        explanation: "Personal functions of art are subjective and highly individualistic, making them\nchallenging to generalize or explain definitively."
      },
      {
        id: "gned01-q22",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Which of the following best exemplifies the 'therapeutic'\nfunction of art?",
        options: [
          "a building designed for practical use",
          "a political cartoon criticizing a government policy",
          "jewelry designed to enhance physical appearance",
          "music chosen for hospitals to calm patients"
        ],
        correctAnswer: 3, // D
        explanation: "Therapeutic art is used for healing and comfort. Music in hospitals is a clear\nexample of art intentionally used for its calming and therapeutic effects."
      },
      {
        id: "gned01-q23",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Social functions of art are concerned with:",
        options: [
          "an individual's emotional release",
          "aspects of collective life and society",
          "purely aesthetic considerations",
          "the artist's personal biography"
        ],
        correctAnswer: 1, // B
        explanation: "Social functions of art address the broader community and societal aspects,\ndistinguishing them from individualistic or purely aesthetic functions."
      },
      {
        id: "gned01-q24",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Art performs a 'social description' function when it:",
        options: [
          "reflects the thoughts, feelings, and lives of people in a historical period",
          "serves a practical, everyday purpose",
          "creates chaos and disorder",
          "promotes individualistic expression"
        ],
        correctAnswer: 0, // A
        explanation: "Social description in art involves artworks that reveal insights into how people\nlived, felt, and thought during specific historical contexts."
      },
      {
        id: "gned01-q25",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Physical functions of art are most evident in:",
        options: [
          "functional objects like furniture and buildings",
          "abstract paintings",
          "emotional musical compositions",
          "philosophical literary works"
        ],
        correctAnswer: 0, // A
        explanation: "Physical functions are most directly seen in art forms that are created to serve\npractical purposes, such as architecture and design of everyday objects."
      },
      {
        id: "gned01-q26",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Fine art is distinguished by its emphasis on:",
        options: [
          "commercial viability",
          "following predetermined formulas and rules",
          "free and open-ended exploration",
          "strict adherence to craft traditions"
        ],
        correctAnswer: 2, // C
        explanation: "Fine art is characterized by its focus on exploratory and original processes,\nmoving beyond formulaic or purely craft-based approaches."
      },
      {
        id: "gned01-q27",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Historically, in many cultures, individuals who created structures\nand objects were primarily considered:",
        options: [
          "geniuses",
          "scientists",
          "artisans or craftspeople",
          "philosophers"
        ],
        correctAnswer: 2, // C
        explanation: "In historical contexts, particularly before the modern concept of 'artist', creators\nwere often seen as artisans or craftspeople, valued for their skills in making\nfunctional or decorative items."
      },
      {
        id: "gned01-q28",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Apprenticeship in Medieval Europe primarily focused on:",
        options: [
          "theoretical knowledge of arts",
          "independent artistic experimentation",
          "learning all aspects of a profession from a master",
          "rapid skill acquisition for mass production"
        ],
        correctAnswer: 2, // C
        explanation: "Medieval apprenticeships aimed at comprehensive training in a trade, where\nstudents learned all facets of a profession directly from an experienced master."
      },
      {
        id: "gned01-q29",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Aesthetics is best defined as the:",
        options: [
          "historical analysis of art movements",
          "practical application of art techniques",
          "economic valuation of artworks",
          "philosophical study of art and beauty"
        ],
        correctAnswer: 3, // D
        explanation: "Aesthetics is the branch of philosophy concerned with the nature of art, beauty,\nand taste, exploring fundamental questions about artistic value and perception."
      },
      {
        id: "gned01-q30",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "The 'elements of art' are described as:",
        options: [
          "the principles that organize an artwork",
          "the building blocks or visual components of an artwork",
          "the emotional interpretations of art",
          "the historical periods that influence art"
        ],
        correctAnswer: 1, // B
        explanation: "Elements of art are the fundamental visual components—like line, shape, color\n—that artists use to construct an artwork, acting as its basic building blocks."
      },
      {
        id: "gned01-q31",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "A 'line' in art is defined as:",
        options: [
          "the tactile quality of a surface",
          "a mark on a surface with length and direction",
          "the lightness or darkness of colors",
          "a two-dimensional area"
        ],
        correctAnswer: 1, // B
        explanation: "A line is characterized by its length and direction, being a fundamental mark\nmade on a surface, often by a tool."
      },
      {
        id: "gned01-q32",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Horizontal lines in art are often used to create a sense of:",
        options: [
          "dynamic action and movement",
          "height and energy",
          "flatness, depth, and distance",
          "instability and uncertainty"
        ],
        correctAnswer: 2, // C
        explanation: "Horizontal lines typically convey a sense of calmness, stability, and often, depth\nand distance in a visual composition."
      },
      {
        id: "gned01-q33",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Vertical lines are primarily used by artists to evoke a feeling of:",
        options: [
          "peace and tranquility",
          "movement and action",
          "height and strength",
          "softness and grace"
        ],
        correctAnswer: 2, // C
        explanation: "Vertical lines are associated with height, strength, and stability, often used to\ndepict upright structures or convey a sense of elevation."
      },
      {
        id: "gned01-q34",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Diagonal lines in artwork are most effective in creating:",
        options: [
          "harmony and softness",
          "movement and energy",
          "stability and balance",
          "depth and flatness"
        ],
        correctAnswer: 1, // B
        explanation: "Diagonal lines are dynamic and convey a sense of action, movement, and\nenergy, making them effective for depicting dynamic scenes."
      },
      {
        id: "gned01-q35",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Curved lines are often utilized to show:",
        options: [
          "harshness and anger",
          "emotion, softness, and harmony",
          "rigid structure",
          "mechanical precision"
        ],
        correctAnswer: 1, // B
        explanation: "Curved lines are generally associated with softness, grace, harmony, and\nemotional expression, contrasting with the rigidity of straight lines."
      },
      {
        id: "gned01-q36",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "A 'shape' in art is best described as:",
        options: [
          "the surface feel of an artwork",
          "a three-dimensional element",
          "the lightness and darkness of tones",
          "an enclosed two-dimensional area"
        ],
        correctAnswer: 3, // D
        explanation: "Shape is a two-dimensional area defined by lines or contrasts in value, enclosed\nand flat, differing from three-dimensional 'form'."
      },
      {
        id: "gned01-q37",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Geometric shapes are characterized by being:",
        options: [
          "natural and organic",
          "precise and measurable, often made with tools",
          "emotionally expressive",
          "complex and imprecise"
        ],
        correctAnswer: 1, // B
        explanation: "Geometric shapes are precise, often mathematical, and created using tools like\nrulers or compasses, giving a sense of order and structure."
      },
      {
        id: "gned01-q38",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Form' as an element of art differs from 'shape' primarily\nbecause form is:",
        options: [
          "always organic",
          "always geometric",
          "two-dimensional",
          "three-dimensional and encloses volume"
        ],
        correctAnswer: 3, // D
        explanation: "Form is three-dimensional, possessing length, width, and height, thus enclosing\nvolume, unlike shape which is flat and two-dimensional."
      },
      {
        id: "gned01-q39",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Value' in art refers to:",
        options: [
          "the historical context of an artwork",
          "the monetary worth of an artwork",
          "the emotional impact of an artwork",
          "the lightness and darkness of colors or tones"
        ],
        correctAnswer: 3, // D
        explanation: "Value describes the range of light to dark in an artwork, often represented on a\ngrayscale and crucial for creating contrast and depth."
      },
      {
        id: "gned01-q40",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Color harmony' is achieved when colors:",
        options: [
          "are randomly selected",
          "are used in their most saturated form",
          "look good together, creating a pleasing effect",
          "are all primary colors"
        ],
        correctAnswer: 2, // C
        explanation: "Color harmony refers to aesthetically pleasing combinations of colors, creating\na sense of unity and visual satisfaction."
      },
      {
        id: "gned01-q41",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Complementary' colors are located:",
        options: [
          "in the warm section of the color wheel",
          "next to each other on the color wheel",
          "in the cool section of the color wheel",
          "opposite each other on the color wheel"
        ],
        correctAnswer: 3, // D
        explanation: "Complementary colors are pairs that are directly opposite on the color wheel,\nknown for creating high contrast and vibrancy when used together."
      },
      {
        id: "gned01-q42",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "A 'monochromatic' color scheme uses:",
        options: [
          "various hues of different colors",
          "three colors evenly spaced on the color wheel",
          "colors that are opposite on the color wheel",
          "different shades, tints, and tones of one base color"
        ],
        correctAnswer: 3, // D
        explanation: "Monochromatic schemes are based on a single hue and its variations in value\nand saturation, achieved through tints, tones, and shades."
      },
      {
        id: "gned01-q43",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Analogous' colors are:",
        options: [
          "three colors opposite each other",
          "three colors side by side on the color wheel",
          "colors that create high contrast",
          "variations of a single color"
        ],
        correctAnswer: 1, // B
        explanation: "Analogous color schemes use colors that are adjacent to each other on the color\nwheel, often creating a harmonious and subtle blend."
      },
      {
        id: "gned01-q44",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Space' as an element of art relates to:",
        options: [
          "the absence of color in an artwork",
          "the physical dimensions of the artwork",
          "the emotional atmosphere of an artwork",
          "how an artwork depicts depth and dimension"
        ],
        correctAnswer: 3, // D
        explanation: "Space in art deals with creating the illusion of depth and three-dimensionality\non a two-dimensional surface, or the actual space in three-dimensional art."
      },
      {
        id: "gned01-q45",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Positive space' in art refers to:",
        options: [
          "space outside of the artwork's frame",
          "space that is brightly lit",
          "areas of the artwork filled with content",
          "empty areas in an artwork"
        ],
        correctAnswer: 2, // C
        explanation: "Positive space is the area within an artwork that is occupied by subjects or\nforms, the content itself, as opposed to the empty areas around it."
      },
      {
        id: "gned01-q46",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Linear perspective' is a technique used to create illusion of\nspace using:",
        options: [
          "variations in color intensity",
          "lines converging to vanishing points",
          "changes in texture",
          "overlapping shapes"
        ],
        correctAnswer: 1, // B
        explanation: "Linear perspective is a mathematical system for creating depth on a flat surface\nby making parallel lines converge at points on a horizon line."
      },
      {
        id: "gned01-q47",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Texture' in art refers to:",
        options: [
          "the color palette of an artwork",
          "the smoothness of a surface",
          "the tactile qualities of a surface or its visual representation",
          "the emotional tone of an artwork"
        ],
        correctAnswer: 2, // C
        explanation: "Texture describes how a surface feels (tactile texture) or appears as if it would\nfeel (visual texture), adding sensory dimension to art."
      },
      {
        id: "gned01-q48",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Composition' in art refers to:",
        options: [
          "the materials used to create an artwork",
          "how elements of art and principles of design are arranged",
          "the historical period in which an artwork was created",
          "the artist's personal feelings expressed in the artwork"
        ],
        correctAnswer: 1, // B
        explanation: "Composition involves the overall arrangement and organization of elements of\nart according to principles of design to create a unified and effective artwork."
      },
      {
        id: "gned01-q49",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "The 'principles of design' are best described as:",
        options: [
          "the basic visual components of art",
          "techniques for applying paint",
          "historical movements in art",
          "concepts that govern the arrangement of elements in art"
        ],
        correctAnswer: 3, // D
        explanation: "Principles of design are guidelines that artists use to organize and structure the\nelements of art within a composition to achieve specific visual effects and\ncommunicate ideas effectively."
      },
      {
        id: "gned01-q50",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Balance' in design refers to:",
        options: [
          "the dominance of one color",
          "the use of only symmetrical elements",
          "a state of equal visual weight or stability",
          "the absence of contrast"
        ],
        correctAnswer: 2, // C
        explanation: "Balance in design is about creating visual equilibrium, where elements are\narranged to give a sense of stability and equal weight, whether symmetrical,\nasymmetrical, or radial."
      },
      {
        id: "gned01-q51",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Symmetrical balance' is achieved when:",
        options: [
          "elements radiate from a central point",
          "elements are arranged unevenly",
          "there is no discernible order",
          "one side of the artwork is a mirror image of the other"
        ],
        correctAnswer: 3, // D
        explanation: "Symmetrical balance, also known as formal balance, occurs when both sides of\nan artwork mirror each other along a central axis, creating a sense of formality\nand stability."
      },
      {
        id: "gned01-q52",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Unity' in art is the sense of:",
        options: [
          "strong contrast and tension",
          "variety and complexity",
          "oneness and coherence, where elements belong together",
          "chaos and disorder"
        ],
        correctAnswer: 2, // C
        explanation: "Unity is the principle of design that creates a sense of wholeness or 'oneness' in\nan artwork, where all elements appear to belong together and contribute to a\ncohesive visual experience."
      },
      {
        id: "gned01-q53",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Rhythm' in design is described as:",
        options: [
          "the use of contrasting colors",
          "the emotional intensity of colors",
          "a visual tempo or beat created by repetition",
          "the focal point of an artwork"
        ],
        correctAnswer: 2, // C
        explanation: "Rhythm is a principle that creates a sense of movement and visual flow through\nthe repetition of elements, much like a beat in music."
      },
      {
        id: "gned01-q54",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Emphasis' in art is used to:",
        options: [
          "minimize visual interest",
          "balance all elements equally",
          "create a sense of randomness",
          "focus attention on a particular spot or area"
        ],
        correctAnswer: 3, // D
        explanation: "Emphasis is a design principle used to create a focal point, drawing the viewer's\nattention to a specific area or element in an artwork."
      },
      {
        id: "gned01-q55",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Movement' in art can be either actual or:",
        options: [
          "implied",
          "chaotic",
          "static",
          "balanced"
        ],
        correctAnswer: 0, // A
        explanation: "Movement in art can be real (actual movement in kinetic sculpture) or implied\n(creating the illusion of motion in static media through lines, shapes, etc.)."
      },
      {
        id: "gned01-q56",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Contrast' in design refers to:",
        options: [
          "difference between objects, creating visual interest",
          "harmonious blending of elements",
          "similarity between objects",
          "lack of color variation"
        ],
        correctAnswer: 0, // A
        explanation: "Contrast is created by differences in elements like color, value, texture, etc., to\nadd visual interest, highlight parts, or create dynamic effects."
      },
      {
        id: "gned01-q57",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Proportion' in art relates to:",
        options: [
          "the use of primary colors only",
          "the emotional content of an artwork",
          "the relationship of sizes or quantities of different parts within a whole",
          "the absence of depth in an artwork"
        ],
        correctAnswer: 2, // C
        explanation: "Proportion refers to how the sizes of different parts of an artwork relate to each\nother and to the whole, influencing the perception of scale and realism."
      },
      {
        id: "gned01-q58",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "If a student is studying ancient Greek tragedies to understand\nuniversal themes of suffering and redemption, which aspect of\nHumanities is most directly being explored?",
        options: [
          "Appreciating the aesthetic qualities of dramatic literature",
          "Analyzing linguistic structures of classical Greek language",
          "Exploring capacities considered characteristic of human beings across\ntime",
          "Identifying the historical context of ancient civilizations"
        ],
        correctAnswer: 2, // C
        explanation: "Humanities delves into the fundamental powers and capacities inherent in\nhuman beings, examining themes that resonate across different eras and\ncultures."
      },
      {
        id: "gned01-q59",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "A contemporary dance performance aims to provoke thought\nand challenge societal norms. How does this align with the 'formal\nobject' of Humanities?",
        options: [
          "By emphasizing the physical exertion and technical skill of the dancers",
          "By demonstrating the global diversity of dance traditions",
          "By fostering creativity and appreciation through expressive movement",
          "By focusing on the historical evolution of dance movements"
        ],
        correctAnswer: 2, // C
        explanation: "The 'formal object' of Humanities, especially in art, is centered around\ncultivating creativity and appreciation. Performances that challenge norms\nencourage viewers to engage creatively and appreciate different perspectives."
      },
      {
        id: "gned01-q60",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Which of the following best illustrates the 'material object' of\nHumanities as a field of study?",
        options: [
          "The evolution of political systems",
          "The concept of justice in law",
          "A philosophical debate on ethics",
          "A Renaissance sculpture"
        ],
        correctAnswer: 3, // D
        explanation: "The 'material object' of Humanities refers to the tangible creations and artifacts\nthat are studied. A Renaissance sculpture, being a physical artwork, directly\nrepresents this object of study."
      },
      {
        id: "gned01-q61",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Studying Humanities contributes to building a 'global\nperspective'. Which scenario exemplifies this benefit most\neffectively?",
        options: [
          "Memorizing dates of major historical events",
          "Learning to appreciate diverse musical traditions from around the world",
          "Mastering a foreign language for business communication",
          "Analyzing economic indicators of different countries"
        ],
        correctAnswer: 1, // B
        explanation: "Gaining a global perspective through Humanities involves understanding and\nappreciating the diverse cultural expressions of different societies, such as their\nmusical traditions."
      },
      {
        id: "gned01-q62",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Rationality, kindness, and tenderness are considered qualities\nassociated with being human within the context of Humanities.\nHow does studying literature enhance these qualities?",
        options: [
          "By improving vocabulary and grammar skills",
          "By teaching effective communication techniques",
          "By presenting diverse characters and moral dilemmas that encourage\nempathy and critical thinking",
          "By providing historical accounts of human behavior"
        ],
        correctAnswer: 2, // C
        explanation: "Literature, as part of Humanities, explores the human condition through stories\nand characters, fostering rationality by engaging critical thinking and\npromoting kindness and tenderness through empathy for diverse experiences."
      },
      {
        id: "gned01-q63",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "If 'Humanities' is derived from 'Humanitas', emphasizing\nqualities of being human, which learning outcome is LEAST aligned\nwith the essence of Humanities?",
        options: [
          "Fostering cultural sensitivity",
          "Improving technical proficiency in engineering",
          "Developing critical thinking skills",
          "Enhancing emotional intelligence"
        ],
        correctAnswer: 1, // B
        explanation: "While valuable, technical proficiency in engineering is less directly related to the\ncore emphasis of Humanities on human qualities, cultural understanding, and\ncritical thought, which are central to 'Humanitas'."
      },
      {
        id: "gned01-q64",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Consider the statement: 'Art is the expression or application of\nhuman creative skill and imagination.' Which of the following\nactivities is LEAST likely to be classified as 'art' under this definition?",
        options: [
          "Writing a persuasive legal argument",
          "Designing a user-friendly mobile application",
          "Composing a symphony that evokes intense emotions",
          "Creating a realistic portrait painting"
        ],
        correctAnswer: 0, // A
        explanation: "While legal argument requires skill, its primary purpose is persuasion within a\nstructured framework rather than expression of creative skill and imagination\nfor aesthetic or emotional impact, unlike the other options."
      },
      {
        id: "gned01-q65",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Creativity in art is described as 'the use of imagination or\noriginal ideas'. Which scenario best exemplifies a high degree of\ncreativity in painting?",
        options: [
          "Developing a new painting technique using unconventional materials to\nexpress abstract emotions",
          "Painting portraits in a traditional style to meet client requests",
          "Meticulously copying a photograph using paint",
          "Following a step-by-step tutorial to paint a landscape"
        ],
        correctAnswer: 0, // A
        explanation: "Creativity is best exemplified by originality and imagination. Developing a new\ntechnique and using unconventional materials to express abstract emotions\nshowcases a high degree of creative innovation."
      },
      {
        id: "gned01-q66",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Imagination in art involves forming new ideas or concepts of\nexternal objects not present to the senses. How is imagination\ncrucial in abstract art?",
        options: [
          "To create compositions based on feelings and concepts rather than visual\nreality",
          "To adhere to traditional artistic techniques",
          "To accurately represent real-world objects",
          "To ensure the artwork is easily understood by all viewers"
        ],
        correctAnswer: 0, // A
        explanation: "In abstract art, imagination is paramount as artists aim to visualize and express\nnon-representational ideas, feelings, and concepts, moving away from depicting\ntangible external objects."
      },
      {
        id: "gned01-q67",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Expression in art is 'the process of making known one's thoughts\nor feelings'. Which art form relies most directly on physical\nembodiment for expression?",
        options: [
          "Painting",
          "Dance",
          "Sculpture",
          "Literature"
        ],
        correctAnswer: 1, // B
        explanation: "Dance is the most direct art form for expressing thoughts and feelings because\nit uses the human body as its primary medium, directly conveying emotions\nthrough movement and gesture."
      },
      {
        id: "gned01-q68",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "The assumption 'Art is Universal' suggests art transcends\ncultural and temporal boundaries. Which of the following\nchallenges this assumption most effectively?",
        options: [
          "The evolution of art styles over centuries",
          "The varying interpretations of symbols across different cultures",
          "The personal preferences of individual art critics",
          "The economic value assigned to art in different markets"
        ],
        correctAnswer: 1, // B
        explanation: "While art can have universal appeal, varying interpretations of symbols across\ncultures highlight that the meaning and reception of art is not always\nuniversally understood due to cultural context."
      },
      {
        id: "gned01-q69",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "The cultural assumption of art implies that art is shaped by and\nreflective of its cultural context. How does understanding the\ncultural context enhance art appreciation?",
        options: [
          "It standardizes the emotional response to art",
          "It limits the interpretation of art to its original cultural meaning",
          "It allows for objective judgment of artistic quality",
          "It provides insight into the values, beliefs, and social conditions that\ninfluenced the artwork's creation"
        ],
        correctAnswer: 3, // D
        explanation: "Understanding the cultural context of art enriches appreciation by revealing the\ndeeper meanings, values, and societal influences embedded within the artwork,\nmoving beyond surface-level observation."
      },
      {
        id: "gned01-q70",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Art is NOT nature' is an assumption that distinguishes human\ncreation from the natural world. Which artwork characteristic best\nembodies this distinction?",
        options: [
          "Intentional design and manipulation of elements to convey a specific idea\nor emotion",
          "Inspiration drawn from natural forms and patterns",
          "Use of natural materials like wood and stone",
          "Representation of natural landscapes and scenes"
        ],
        correctAnswer: 0, // A
        explanation: "The distinction 'Art is NOT nature' is best embodied by the intentional design\nand manipulation inherent in art, where artists consciously shape elements to\ncommunicate ideas or emotions, unlike the spontaneous occurrence of nature."
      },
      {
        id: "gned01-q71",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "The assumption 'Art involves experience' emphasizes the\ninteraction between the artwork and the observer. Which aspect of\nexperiencing art is most personal and subjective?",
        options: [
          "Recognizing the artistic techniques used by the creator",
          "The emotional and intellectual response evoked in the individual viewer",
          "Understanding the historical period in which the art was created",
          "Identifying the cultural symbols embedded within the artwork"
        ],
        correctAnswer: 1, // B
        explanation: "The emotional and intellectual response of the viewer is the most subjective\naspect of experiencing art, as it is uniquely shaped by individual background,\nemotions, and perspectives."
      },
      {
        id: "gned01-q72",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Considering 'Art as a form of Creation', what is the most\nindispensable element for an artist to bring art into existence?",
        options: [
          "Access to expensive materials",
          "Recognition from established art institutions",
          "The act of bringing something new into being through skill and\nimagination",
          "Formal training in art techniques"
        ],
        correctAnswer: 2, // C
        explanation: "The essence of 'Art as a form of Creation' lies in the artist's ability to originate\nand materialize something new, driven by skill and imagination. This creative\nact is fundamental to art's existence."
      },
      {
        id: "gned01-q73",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Personal functions of art are considered difficult to explain\nbecause they are primarily:",
        options: [
          "Uniform across all individuals",
          "Limited to therapeutic purposes",
          "Intentionally hidden by artists",
          "Subjective and vary from person to person"
        ],
        correctAnswer: 3, // D
        explanation: "Personal functions of art are inherently subjective and vary greatly as they are\ntied to individual emotions, needs, and experiences, making them challenging\nto generalize or explain definitively."
      },
      {
        id: "gned01-q74",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Which scenario exemplifies the 'therapeutic' function of art most\ndirectly?",
        options: [
          "Creating a propaganda poster to influence public opinion",
          "Building a monument to commemorate a historical event",
          "Designing functional furniture for mass production",
          "Listening to calming music to reduce anxiety"
        ],
        correctAnswer: 3, // D
        explanation: "The 'therapeutic' function of art is best exemplified by its ability to heal or\nprovide comfort. Listening to calming music for anxiety relief directly serves this\npersonal therapeutic purpose."
      },
      {
        id: "gned01-q75",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Social functions of art are concerned with art's role in collective\nlife. Which of these is NOT primarily a social function of art?",
        options: [
          "Documenting social and historical realities",
          "Influencing social behavior and norms",
          "Providing personal emotional release for the artist",
          "Celebrating community values and events"
        ],
        correctAnswer: 2, // C
        explanation: "Providing personal emotional release is primarily a personal function of art.\nSocial functions focus on art's impact and role within a community or society,\nsuch as influencing behavior or celebrating values."
      },
      {
        id: "gned01-q76",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Physical functions of art are most evident in which type of art?",
        options: [
          "Abstract paintings",
          "Performance art",
          "Functional architecture and design",
          "Conceptual installations"
        ],
        correctAnswer: 2, // C
        explanation: "Physical functions of art are most directly seen in functional architecture and\ndesign, where the primary purpose is to serve a physical need or service, such\nas shelter or utility."
      },
      {
        id: "gned01-q77",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Aesthetics, as a branch of philosophy, is best defined as the\nstudy of:",
        options: [
          "The psychological impact of color in art",
          "The market value of artworks",
          "The historical progression of art movements",
          "The nature of beauty, art, and taste"
        ],
        correctAnswer: 3, // D
        explanation: "Aesthetics is the philosophical inquiry into the fundamental nature of beauty,\nart, and taste, exploring concepts like artistic value, sensory experience, and\njudgments of sentiment."
      },
      {
        id: "gned01-q78",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "A 'line' in art is defined most accurately as:",
        options: [
          "A mark on a surface with length and direction",
          "The lightness or darkness of colors",
          "A two-dimensional area with height and width",
          "The tactile quality of a surface"
        ],
        correctAnswer: 0, // A
        explanation: "A line is fundamentally defined as a mark created on a surface that has both\nlength and direction. It is a basic but versatile element in art."
      },
      {
        id: "gned01-q79",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "If Humanities is concerned with cultivating the 'qualities of\nbeing human,' which of the following would be considered the\nMOST relevant outcome of studying it?",
        options: [
          "Improved skills in quantitative data analysis and interpretation.",
          "Enhanced capacity for critical thinking and ethical reasoning.",
          "Increased proficiency in scientific research methodologies.",
          "Greater efficiency in managing technological systems and infrastructures."
        ],
        correctAnswer: 1, // B
        explanation: "Humanities, stemming from 'Humanitas,' focuses on developing human\nqualities such as rationality, kindness, and tenderness. Critical thinking and\nethical reasoning are directly related to these qualities."
      },
      {
        id: "gned01-q80",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Considering the scope of Humanities, which scenario best\nexemplifies its interdisciplinary nature?",
        options: [
          "A historian analyzing ancient texts to understand societal structures.",
          "An art historian examining the religious and social influences on\nRenaissance paintings.",
          "A linguist studying the evolution of grammar in a specific language.",
          "A philosopher using logical reasoning to debate ethical dilemmas."
        ],
        correctAnswer: 1, // B
        explanation: "The interdisciplinary nature of Humanities is best shown when multiple\nbranches are combined. Examining religious and social influences on\nRenaissance paintings combines art history, religion, and history."
      },
      {
        id: "gned01-q81",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Understanding 'Humanities' as a 'branch of learning' primarily\ndirects its focus towards:",
        options: [
          "The study of natural phenomena and physical laws.",
          "The investigation of biological organisms and ecosystems.",
          "The analysis of economic systems and market behaviors.",
          "The exploration of human expressions through arts and culture."
        ],
        correctAnswer: 3, // D
        explanation: "Humanities, as a branch of learning, is specifically defined as the study of the\narts. This includes visual arts, music, dance, theater, literature, and more, all\nexpressions of human culture."
      },
      {
        id: "gned01-q82",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "If 'artwork' is considered the 'material object' of Humanities, and\n'creativity and appreciation' its 'formal object,' how do these objects\nrelate to each other in the study of Humanities?",
        options: [
          "Material objects are created to limit the scope of formal objects.",
          "Formal objects are the theoretical frameworks used to analyze material\nobjects.",
          "Formal objects dictate the methods used in the creation of material\nobjects.",
          "Material objects are the tangible outputs through which formal objects\nare realized and explored."
        ],
        correctAnswer: 3, // D
        explanation: "In Humanities, 'artwork' (material object) is the tangible creation that embodies\n'creativity and appreciation' (formal object). The artwork is the medium through\nwhich creativity is expressed and appreciation is evoked and studied."
      },
      {
        id: "gned01-q83",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "The statement 'Art is Universal' implies that:",
        options: [
          "Artistic techniques and materials are consistent worldwide.",
          "Art is understood and valued across different cultures and time periods.",
          "Art must always convey the same message to every viewer globally.",
          "Art from all cultures should look aesthetically similar."
        ],
        correctAnswer: 1, // B
        explanation: "The assumption that 'Art is Universal' means that regardless of cultural or\ntemporal context, art can be recognized and appreciated for its inherent human\nvalue and expression."
      },
      {
        id: "gned01-q84",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "The assumption 'Art is Cultural' suggests that:",
        options: [
          "Cultural background is irrelevant to the creation and appreciation of art.",
          "The interpretation and value of art are influenced by its cultural context.",
          "Art is only relevant to the culture from which it originated.",
          "Art should primarily focus on representing cultural traditions accurately."
        ],
        correctAnswer: 1, // B
        explanation: "The 'Art is Cultural' assumption emphasizes that art is deeply embedded within\nand reflective of its cultural origins. Understanding the cultural context is\ncrucial for interpreting and appreciating art."
      },
      {
        id: "gned01-q85",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "When we say 'Art is NOT nature,' we primarily differentiate art\nfrom nature by highlighting art's:",
        options: [
          "Ability to exist independently of human perception.",
          "Dependence on natural materials for its creation.",
          "Capacity to perfectly mimic natural forms and appearances.",
          "Origin as a product of human intention and skill."
        ],
        correctAnswer: 3, // D
        explanation: "'Art is NOT nature' points to the distinction that art is a human creation,\nintentionally crafted and imbued with human expression, unlike naturally\noccurring phenomena."
      },
      {
        id: "gned01-q86",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "The assumption 'Art involves experience' emphasizes:",
        options: [
          "The physical materials used to create the artwork.",
          "The emotional and intellectual engagement between the artwork and the\nobserver.",
          "The historical and cultural background of the artwork.",
          "The artist's skill in accurately depicting reality."
        ],
        correctAnswer: 1, // B
        explanation: "'Art involves experience' highlights that art is not just about creation but also\nabout the interaction and subjective experience an individual has when\nengaging with the artwork."
      },
      {
        id: "gned01-q87",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Considering 'Art as a form of Creation,' which aspect is MOST\nessential for something to be recognized as art?",
        options: [
          "Its commercial value and market appeal.",
          "Its resemblance to existing artworks.",
          "The presence of creativity and intentional human input.",
          "The artist's innovative use of materials."
        ],
        correctAnswer: 2, // C
        explanation: "For 'Art as a form of Creation,' the indispensable element is the act of human\ncreativity. Art arises from the unique capacity of humans to create and express\nthemselves intentionally."
      },
      {
        id: "gned01-q88",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Personal functions of art are considered subjective because:",
        options: [
          "They are primarily intended for public display and social impact.",
          "They are mainly determined by the artist's individual emotions and\nintentions.",
          "They are easily categorized and universally understood.",
          "They are focused on fulfilling practical needs and utilities."
        ],
        correctAnswer: 1, // B
        explanation: "Personal functions of art are subjective because they are deeply rooted in the\nindividual experience and emotions of the artist, making them varied and\ndifficult to generalize."
      },
      {
        id: "gned01-q89",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Which of the following exemplifies a 'social function' of art\nrelated to 'social description'?",
        options: [
          "A portrait of a historical figure displayed in a museum.",
          "A piece of music used in hospitals for therapeutic purposes.",
          "A building designed for practical housing needs.",
          "A song written to inspire political activism and change."
        ],
        correctAnswer: 0, // A
        explanation: "Art performs a 'social description' function when it reflects or reveals aspects of\nsociety, culture, or history. A portrait of a historical figure in a museum serves to\ndescribe and commemorate a societal aspect."
      },
      {
        id: "gned01-q90",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Physical functions of art are most directly observed in:",
        options: [
          "Architectural designs for buildings and furniture.",
          "Religious sculptures used for spiritual contemplation.",
          "Dance performances expressing cultural narratives.",
          "Abstract paintings intended to evoke emotions."
        ],
        correctAnswer: 0, // A
        explanation: "Physical functions are apparent in art forms designed to serve practical\npurposes. Architecture and furniture design are prime examples where art\nfulfills tangible, physical needs."
      },
      {
        id: "gned01-q91",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Fine art is distinguished from other forms of art primarily by its\nemphasis on:",
        options: [
          "Aesthetic exploration and originality of expression.",
          "Adherence to traditional techniques and styles.",
          "Commercial success and market value.",
          "Practical utility and functional design."
        ],
        correctAnswer: 0, // A
        explanation: "Fine art is characterized by its focus on free and open-ended exploration and\noriginal expression, prioritizing aesthetic and conceptual innovation over\npredetermined formulas or practical applications."
      },
      {
        id: "gned01-q92",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Historically, in many cultures, individuals who created functional\nstructures were primarily seen as:",
        options: [
          "Skilled artisans or craftspeople.",
          "Visionary artists.",
          "Independent entrepreneurs.",
          "Revolutionary thinkers."
        ],
        correctAnswer: 0, // A
        explanation: "Historically, creators of structures and objects were often considered artisans or\ncraftspeople, emphasizing their skill in making rather than their individual\nartistic expression in the modern sense."
      },
      {
        id: "gned01-q93",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Apprenticeship in Medieval Europe was crucial for becoming\nproficient in art because it:",
        options: [
          "Emphasized independent artistic innovation from the beginning.",
          "Focused solely on theoretical knowledge of art.",
          "Guaranteed immediate recognition and fame upon completion.",
          "Provided structured, long-term training under a master craftsman."
        ],
        correctAnswer: 3, // D
        explanation: "Apprenticeships in Medieval Europe were long-term, structured learning\nexperiences where students learned all aspects of a trade from a master,\nensuring skill development and adherence to standards."
      },
      {
        id: "gned01-q94",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Horizontal lines in art are often used to convey a sense of:",
        options: [
          "Height and aspiration.",
          "Movement and energy.",
          "Agitation and excitement.",
          "Calmness and stability."
        ],
        correctAnswer: 3, // D
        explanation: "Horizontal lines in art often suggest rest, calmness, and stability, mimicking the\nhorizon line and creating a sense of flatness and expanse."
      },
      {
        id: "gned01-q95",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Diagonal lines are MOST effective in creating a sense of:",
        options: [
          "Movement and dynamism.",
          "Peace and tranquility.",
          "Solidity and permanence.",
          "Order and structure."
        ],
        correctAnswer: 0, // A
        explanation: "Diagonal lines are dynamic and convey movement, energy, and action, making\nthe subject matter appear less static and more lively."
      },
      {
        id: "gned01-q96",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "Geometric shapes in art are characterized by their:",
        options: [
          "Irregular and complex outlines.",
          "Natural and organic forms.",
          "Precise and measurable forms.",
          "Emotional and expressive qualities."
        ],
        correctAnswer: 2, // C
        explanation: "Geometric shapes are defined by their precise, measurable forms, often created\nusing tools like rulers and compasses, giving a sense of order and structure to\nartwork."
      },
      {
        id: "gned01-q97",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Form' in art differs from 'shape' primarily because 'form' is:",
        options: [
          "Always geometric and precise.",
          "Two-dimensional and flat.",
          "Defined only by its outline or contour.",
          "Three-dimensional and has volume."
        ],
        correctAnswer: 3, // D
        explanation: "Form is three-dimensional, possessing height, width, and depth, thus enclosing\nvolume, while shape is two-dimensional and flat, defined by height and width\nonly."
      },
      {
        id: "gned01-q98",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Color harmony' in art is best described as:",
        options: [
          "The application of colors exactly as they appear in nature.",
          "The arrangement of colors that are visually pleasing together.",
          "The selection of colors based solely on personal preference.",
          "The use of a wide variety of colors to create contrast."
        ],
        correctAnswer: 1, // B
        explanation: "Color harmony is achieved when colors are arranged in a way that is visually\npleasing and creates a sense of unity and aesthetic satisfaction."
      },
    // ... (questions 2 through 98 would be listed here) ...
    {
        id: "gned01-q98",
        type: QuestionType.MULTIPLE_CHOICE,
        question: "'Color harmony' in art is best described as:",
        options: [
          "The application of colors exactly as they appear in nature.",
          "The arrangement of colors that are visually pleasing together.",
          "The selection of colors based solely on personal preference.",
          "The use of a wide variety of colors to create contrast."
        ],
        correctAnswer: 1, // B
        explanation: "Color harmony is achieved when colors are arranged in a way that is visually\npleasing and creates a sense of unity and aesthetic satisfaction."
    },
    // --- NEW QUESTIONS START HERE ---
    {
      id: "gned01-q99",
      type: QuestionType.MULTIPLE_CHOICE,
      question: "According to the text, which component of art is the 'visual focus or the image that may be extracted from examining the artwork'?",
      options: [
        "Content",
        "Form",
        "Subject",
        "Medium"
      ],
      correctAnswer: 2, // C
      explanation: "The text defines 'Subject' as the visual focus or the image that may be extracted from examining the artwork; the 'what'."
    },
    {
      id: "gned01-q100",
      type: QuestionType.MULTIPLE_CHOICE,
      question: "Based on the provided text, what is 'Content' in a work of art?",
      options: [
        "The development and configuration of the artwork.",
        "The visual focus or image.",
        "The meaning that is communicated by the artist or the artwork.",
        "The medium or material used."
      ],
      correctAnswer: 2, // C
      explanation: "The text defines 'Content' as the meaning that is communicated by the artist or the artwork; the 'why'."
    },
    {
      id: "gned01-q101",
      type: QuestionType.MULTIPLE_CHOICE,
      question: "The text describes 'Form' in art as:",
      options: [
        "The meaning communicated by the artwork.",
        "The visual focus or image.",
        "The acknowledged interpretation using symbols.",
        "The development and configuration of the artwork – how elements and medium are put together."
      ],
      correctAnswer: 3, // D
      explanation: "The text defines 'Form' as the development and configuration of the artwork – how the elements and the medium or material are put together; the 'how'."
    },
    {
      id: "gned01-q102",
      type: QuestionType.MULTIPLE_CHOICE,
      question: "Which type of art, according to the text, 'represents objects or events in the real world, usually looking easily recognizable'?",
      options: [
        "Abstract art",
        "Nonrepresentational art",
        "Figurative art", // Representational is also called Figurative
        "Conceptual art"
      ],
      correctAnswer: 2, // C
      explanation: "The text states that Representational art or figurative art represents objects or events in the real world, usually looking easily recognizable."
    },
    {
      id: "gned01-q103",
      type: QuestionType.MULTIPLE_CHOICE,
      question: "What does 'Abstraction' indicate in the depiction of imagery in art, according to the text?",
      options: [
        "A complete focus on realistic detail.",
        "A departure from reality.",
        "The use of only primary colors.",
        "An emphasis on historical accuracy."
      ],
      correctAnswer: 1, // B
      explanation: "The text explicitly states that 'Abstraction indicates a departure from reality in depiction of imagery in art'."
    },
    {
      id: "gned01-q104",
      type: QuestionType.MULTIPLE_CHOICE,
      question: "Which type of art is described as work that 'does not depict anything from the real world (figures, landscapes, animals, etc.)'?",
      options: [
        "Representational art",
        "Figurative art",
        "Abstract art",
        "Nonrepresentational art"
      ],
      correctAnswer: 3, // D
      explanation: "The text defines Nonrepresentational art as work that does not depict anything from the real world."
    },
    {
      id: "gned01-q105",
      type: QuestionType.MULTIPLE_CHOICE,
      question: "The text mentions that Abstract art is always connected to:",
      options: [
        "A specific historical event.",
        "Something visual from the real world.",
        "A philosophical concept.",
        "The artist's dreams."
      ],
      correctAnswer: 1, // B
      explanation: "The text states, 'Abstract art is always connected to something visual from the real world,' even if it departs significantly from reality."
    },
    {
      id: "gned01-q106",
      type: QuestionType.MULTIPLE_CHOICE,
      question: "What is described as the 'most rudimentary level of meaning' that can be extracted from identifiable forms in an artwork?",
      options: [
        "Conventional meaning",
        "Subjective meaning",
        "Factual meaning",
        "Formal meaning"
      ],
      correctAnswer: 2, // C
      explanation: "The text defines 'Factual meaning' as the most rudimentary level of meaning, extracted from identifiable or recognizable forms in the artwork."
    },
    {
      id: "gned01-q107",
      type: QuestionType.MULTIPLE_CHOICE,
      question: "'Conventional meaning' pertains to the acknowledged interpretation of an artwork based on what?",
      options: [
        "The artist's personal feelings only.",
        "The viewer's unique circumstances.",
        "Motifs, signs, and symbols.",
        "The physical materials used."
      ],
      correctAnswer: 2, // C
      explanation: "The text states that Conventional meaning pertains to the acknowledged interpretation using motifs, signs, and symbols as bases of its meaning, established through time and acceptance."
    },
    {
      id: "gned01-q108",
      type: QuestionType.MULTIPLE_CHOICE,
      question: "What type of meaning stems from the 'viewer’s or audience’s circumstances that come into play when engaging with art'?",
      options: [
        "Factual meaning",
        "Conventional meaning",
        "Subjective meaning",
        "Objective meaning"
      ],
      correctAnswer: 2, // C
      explanation: "The text defines 'Subjective meaning' as stemming from the viewer’s or audience’s circumstances (knowledge, learning, experience, values)."
    },
     {
      id: "gned01-q109",
      type: QuestionType.MULTIPLE_CHOICE,
      question: "Besides shapes, colors, and lines, what else might Nonrepresentational art express according to the text?",
      options: [
        "Historical narratives",
        "Accurate portraits",
        "Real-world landscapes",
        "Emotions or feelings"
      ],
      correctAnswer: 3, // D
      explanation: "The text mentions that Nonrepresentational art may also express things that are not visible– emotions or feelings for example."
    },
    {
      id: "gned01-q110",
      type: QuestionType.MULTIPLE_CHOICE,
      question: "Which of the following is a 'Source of Subject' for art?",
      options: [
        "Color theory",
        "Greek and Roman mythology",
        "Brushstroke techniques",
        "Perspective rules"
      ],
      correctAnswer: 1, // B
      explanation: "The text lists 'Greek and Roman mythology' as one of the Sources of Subject for artists."
    },
    {
      id: "gned01-q111",
      type: QuestionType.MULTIPLE_CHOICE,
      question: "Which of the following is a 'Kind of Subject' in art?",
      options: [
        "Compositional balance",
        "Color harmony",
        "Still life",
        "Aesthetic theory"
      ],
      correctAnswer: 2, // C
      explanation: "The text lists 'Still life' as one of the Kinds of Subject depicted in art."
    }
    // --- END OF NEW QUESTIONS ---
  ]
};