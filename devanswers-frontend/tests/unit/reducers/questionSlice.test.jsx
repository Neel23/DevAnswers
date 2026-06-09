import { describe, it, expect, beforeEach } from 'vitest';
import questionReducer, {
  fetchQuestions,
  postQuestion,
} from '../../../src/reducers/questionSlice';

describe('questionSlice reducer', () => {
  const initialState = {
    questions: [],
    currentQuestion: null,
    loading: false,
    error: null,
  };

  // ──────────────────────────────────────────────────────────────────────────
  // Initial State Tests
  // ──────────────────────────────────────────────────────────────────────────

  it('should return the initial state', () => {
    const state = questionReducer(undefined, { type: 'unknown' });
    expect(state).toEqual(initialState);
  });

  // ──────────────────────────────────────────────────────────────────────────
  // fetchQuestions Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('fetchQuestions', () => {
    it('should handle fetchQuestions.pending', () => {
      const state = questionReducer(
        initialState,
        fetchQuestions.pending('requestId')
      );
      expect(state.loading).toBe(true);
      expect(state.error).toBe(null);
    });

    it('should handle fetchQuestions.fulfilled', () => {
      const mockQuestions = [
        {
          _id: 'question-1',
          title: 'Test Question 1',
          voteCount: 5,
        },
        {
          _id: 'question-2',
          title: 'Test Question 2',
          voteCount: 3,
        },
      ];

      const state = questionReducer(
        { ...initialState, loading: true },
        fetchQuestions.fulfilled(mockQuestions, 'requestId')
      );

      expect(state.loading).toBe(false);
      expect(state.questions).toEqual(mockQuestions);
      expect(state.questions.length).toBe(2);
    });

    it('should handle fetchQuestions.rejected', () => {
      const errorMessage = 'Failed to fetch questions';
      const state = questionReducer(
        { ...initialState, loading: true },
        fetchQuestions.rejected(new Error(errorMessage), 'requestId')
      );

      expect(state.loading).toBe(false);
      expect(state.error).toBe(errorMessage);
    });

    it('should handle fetchQuestions.rejected with custom payload', () => {
      const errorPayload = 'Network error';
      const state = questionReducer(
        { ...initialState, loading: true },
        {
          type: fetchQuestions.rejected.type,
          payload: errorPayload,
        }
      );

      expect(state.loading).toBe(false);
      expect(state.error).toBe(errorPayload);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // postQuestion Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('postQuestion', () => {
    it('should handle postQuestion.pending', () => {
      const state = questionReducer(
        initialState,
        postQuestion.pending('requestId')
      );
      expect(state.loading).toBe(true);
    });

    it('should handle postQuestion.fulfilled', () => {
      const existingQuestions = [
        { _id: 'question-1', title: 'Existing Question' },
      ];
      const newQuestion = {
        _id: 'question-2',
        title: 'New Question',
        description: 'New Description',
        voteCount: 0,
      };

      const state = questionReducer(
        { ...initialState, questions: existingQuestions, loading: true },
        postQuestion.fulfilled(newQuestion, 'requestId')
      );

      expect(state.loading).toBe(false);
      expect(state.questions.length).toBe(2);
      expect(state.questions[1]).toEqual(newQuestion);
      expect(state.currentQuestion).toEqual(newQuestion);
    });

    it('should handle postQuestion.rejected', () => {
      const errorMessage = 'Failed to create question';
      const state = questionReducer(
        { ...initialState, loading: true },
        postQuestion.rejected(new Error(errorMessage), 'requestId')
      );

      expect(state.loading).toBe(false);
      expect(state.error).toBe(errorMessage);
    });

    it('should handle postQuestion.rejected with custom payload', () => {
      const errorPayload = 'Validation failed';
      const state = questionReducer(
        { ...initialState, loading: true },
        {
          type: postQuestion.rejected.type,
          payload: errorPayload,
        }
      );

      expect(state.loading).toBe(false);
      expect(state.error).toBe(errorPayload);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // State Transitions Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('state transitions', () => {
    it('should transition from pending to fulfilled correctly', () => {
      let state = questionReducer(
        initialState,
        fetchQuestions.pending('requestId')
      );
      expect(state.loading).toBe(true);

      const mockQuestions = [{ _id: 'q-1', title: 'Test' }];
      state = questionReducer(
        state,
        fetchQuestions.fulfilled(mockQuestions, 'requestId')
      );

      expect(state.loading).toBe(false);
      expect(state.questions).toEqual(mockQuestions);
    });

    it('should transition from pending to rejected correctly', () => {
      let state = questionReducer(
        initialState,
        fetchQuestions.pending('requestId')
      );
      expect(state.loading).toBe(true);

      state = questionReducer(
        state,
        fetchQuestions.rejected(new Error('Error'), 'requestId')
      );

      expect(state.loading).toBe(false);
      expect(state.error).toBeDefined();
    });

    it('should handle multiple fetchQuestions in sequence', () => {
      const firstQuestions = [{ _id: 'q-1' }];
      const secondQuestions = [{ _id: 'q-2' }, { _id: 'q-3' }];

      let state = questionReducer(
        initialState,
        fetchQuestions.fulfilled(firstQuestions, 'requestId-1')
      );
      expect(state.questions).toEqual(firstQuestions);

      state = questionReducer(
        state,
        fetchQuestions.fulfilled(secondQuestions, 'requestId-2')
      );
      expect(state.questions).toEqual(secondQuestions);
      expect(state.questions.length).toBe(2);
    });
  });
});