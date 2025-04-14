import type React from "react";
import { createContext, useContext, useReducer, type ReactNode } from "react"

// Define state types
interface AppState {
  currentSubject: string | null;
  practiceModeCompleted: Record<string, boolean>;
  flashcardModeCompleted: Record<string, boolean>;
}

// Define action types
type Action =
  | { type: "SET_CURRENT_SUBJECT"; payload: string | null }
  | { type: "COMPLETE_PRACTICE_MODE"; payload: string }
  | { type: "COMPLETE_FLASHCARD_MODE"; payload: string };

// Initial state
const initialState: AppState = {
  currentSubject: null,
  practiceModeCompleted: {},
  flashcardModeCompleted: {},
};

// Create context
const StateContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
}>({
  state: initialState,
  dispatch: () => undefined,
});

// Reducer function
const reducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case "SET_CURRENT_SUBJECT":
      return {
        ...state,
        currentSubject: action.payload,
      };
    case "COMPLETE_PRACTICE_MODE":
      return {
        ...state,
        practiceModeCompleted: {
          ...state.practiceModeCompleted,
          [action.payload]: true,
        },
      };
    case "COMPLETE_FLASHCARD_MODE":
      return {
        ...state,
        flashcardModeCompleted: {
          ...state.flashcardModeCompleted,
          [action.payload]: true,
        },
      };
    default:
      return state;
  }
};

// Provider component
export const StateProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <StateContext.Provider value={{ state, dispatch }}>
      {children}
    </StateContext.Provider>
  );
};

// Custom hook to use the context
export const useAppState = () => {
  const context = useContext(StateContext);
  if (!context) {
    throw new Error("useAppState must be used within a StateProvider");
  }
  return context;
};
