# Reviewer Web App

A static web application for reviewing subjects through practice quizzes and flashcards. This application is designed to be easily customizable, allowing you to add your own subjects, practice questions, and flashcards.

## Features

- **Subject Portal** - Browse available subjects
- **Practice Mode** - Test your knowledge with quizzes
- **Flashcard Mode** - Study concepts before taking quizzes
- **Source Protection** - Protects content from easy viewing/editing
- **Leaderboard** - Track performance and compete with others (MongoDB integration)

## MongoDB Integration

The app includes a MongoDB integration for the leaderboard feature, allowing scores to be stored and shared across users.

### Setting Up MongoDB

1. Create a MongoDB Atlas account (free tier available) at [mongodb.com](https://www.mongodb.com/)
2. Create a new cluster and database
3. Update the connection string in `server/.env`:
   ```
   MONGODB_URI=mongodb+srv://your-username:your-password@your-cluster.mongodb.net/reviewer-db
   ```

### Running the API Server

The leaderboard requires a backend API to connect to MongoDB:

```bash
# Install API dependencies
cd server
bun install

# Start the API development server
bun run dev

# Optionally, seed the database with sample data
bun run seed
```

### Running the Full Application

For development with both frontend and API:

```bash
# From the project root
bun run dev:all
```

### Deployment

The API needs to be deployed separately from the frontend. See the [server README](./server/README.md) for deployment instructions.

## How to Add Content

### Adding a New Subject

1. Open the file `src/data/subjects/index.ts`
2. Add a new subject to the `subjects` array:

```typescript
{
  id: "unique-subject-id",
  title: "Subject Title",
  description: "Description of the subject",
  icon: "IconName", // Use an icon name from Lucide icons (e.g., "Calculator", "FlaskConical", "Clock")
  hasPractice: true, // Set to false if you don't have practice questions yet
  hasFlashcards: true, // Set to false if you don't have flashcards yet
}
```

### Adding Practice Questions

1. Create a new file in `src/data/practice/` with your subject ID (e.g., `your-subject-id.ts`)
2. Use the following template to create your practice set:

```typescript
import { PracticeSet, QuestionType } from "./types";

export const yourSubjectPractice: PracticeSet = {
  subjectId: "your-subject-id", // Must match the subject ID
  title: "Your Practice Set Title",
  description: "Description of your practice set",
  questions: [
    // Multiple Choice Question Example
    {
      id: "unique-question-id-1",
      type: QuestionType.MULTIPLE_CHOICE,
      question: "Your question text here?",
      options: ["Option A", "Option B", "Option C", "Option D"],
      correctAnswer: 0, // Index of the correct option (0 = Option A)
      explanation: "Optional explanation of the answer"
    },
    // True/False Question Example
    {
      id: "unique-question-id-2",
      type: QuestionType.TRUE_FALSE,
      question: "Is this statement true?",
      correctAnswer: true, // true or false
      explanation: "Optional explanation"
    },
    // Question/Answer Question Example
    {
      id: "unique-question-id-3",
      type: QuestionType.QUESTION_ANSWER,
      question: "What is the answer to this question?",
      correctAnswer: "The answer",
      ignoreOrder: false, // Set to true if word order doesn't matter (default: false)
      explanation: "Optional explanation"
    },
    // Enumeration Question Example
    {
      id: "unique-question-id-4",
      type: QuestionType.ENUMERATION,
      question: "List the first three prime numbers.",
      correctAnswers: ["2", "3", "5"], // Array of correct answers
      ignoreOrder: true, // Whether order matters (default: false)
      minCorrectAnswers: 2, // Optional: Minimum correct answers needed to pass
      explanation: "Optional explanation"
    }
  ]
};
```

3. Add your practice set to the main index file `src/data/practice/index.ts`:

```typescript
import { yourSubjectPractice } from "./your-subject-id";

// Add to practiceSets array
export const practiceSets: PracticeSet[] = [
  mathPractice,
  sciencePractice,
  historyPractice,
  yourSubjectPractice, // Add your practice set here
];

// Add to exports
export { mathPractice, sciencePractice, historyPractice, yourSubjectPractice };
```

#### Question Types

The application supports the following question types:

1. **Multiple Choice**: Select one correct answer from several options.
2. **True/False**: Simple true or false questions.
3. **Question/Answer**: Open-ended questions with a text answer.
   - Add `ignoreOrder: true` if the order of words in the answer doesn't matter.
4. **Enumeration**: Questions that require listing multiple items.
   - Set `ignoreOrder: true` if the order of the answers doesn't matter.
   - Optional: Set `minCorrectAnswers` if only a minimum number of correct answers is required.

### Adding Flashcards

1. Create a new file in `src/data/flashcards/` with your subject ID (e.g., `your-subject-id.ts`)
2. Use the following template to create your flashcard set:

```typescript
import { FlashcardSet } from "./types";

export const yourSubjectFlashcards: FlashcardSet = {
  subjectId: "your-subject-id", // Must match the subject ID
  title: "Your Flashcard Set Title",
  description: "Description of your flashcard set",
  cards: [
    {
      id: "unique-card-id-1",
      front: "Question or concept on the front of the card",
      back: "Answer or explanation on the back of the card"
    },
    {
      id: "unique-card-id-2",
      front: "Another question or concept",
      back: "Another answer or explanation"
    }
    // Add more cards as needed
  ]
};
```

3. Add your flashcard set to the main index file `src/data/flashcards/index.ts`:

```typescript
import { yourSubjectFlashcards } from "./your-subject-id";

// Add to flashcardSets array
export const flashcardSets: FlashcardSet[] = [
  mathFlashcards,
  scienceFlashcards,
  historyFlashcards,
  yourSubjectFlashcards, // Add your flashcard set here
];

// Add to exports
export { mathFlashcards, scienceFlashcards, historyFlashcards, yourSubjectFlashcards };
```

## Adding Icons

If you need to use new icons that aren't already imported in the app:

1. Open `src/utils/icons.tsx`
2. Import the icon from Lucide React:

```typescript
import {
  Calculator,
  FlaskConical,
  Clock,
  HelpCircle,
  BookOpen,
  Brain,
  YourNewIcon, // Add your new icon here
} from "lucide-react";
```

3. Add the icon to the switch statement:

```typescript
case "YourNewIcon":
  return <YourNewIcon className={className} size={size} />;
```

## Development

To run the application locally:

```bash
# Install dependencies
bun install

# Start the development server
bun run dev
```

## Building for Production

```bash
# Create a production build
bun run build

# Preview the production build
bun run preview
```
