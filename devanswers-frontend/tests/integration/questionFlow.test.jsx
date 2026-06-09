import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { server } from '../mocks/server';
import { mockQuestions, mockUsers } from '../mocks/mockData';
import questionReducer, {
  fetchQuestions,
  fetchQuestionById,
  postQuestion,
  voteQuestion,
  voteAnswer,
  postAnswer,
} from '../../src/reducers/questionSlice';
import userReducer from '../../src/reducers/userSlice';

describe('Question Flow Integration Tests', () => {
  let store;

  beforeEach(() => {
    // Create a fresh store for each test
    store = configureStore({
      reducer: {
        question: questionReducer,
        user: userReducer,
      },
    });

    // Mock user info in localStorage
    const mockUserInfo = {
      token: mockUsers.user1.token,
      userId: mockUsers.user1.userId,
      name: mockUsers.user1.name,
    };
    localStorage.setItem('userInfo', JSON.stringify(mockUserInfo));

    // Pre-populate user state with userInfo directly
    const userState = store.getState().user;
    store.dispatch({
      type: 'user/loginUser/fulfilled',
      payload: mockUserInfo,
    });
  });

  afterEach(() => {
    localStorage.clear();
  });

  // ──────────────────────────────────────────────────────────────────────────
  // fetchQuestions Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('fetchQuestions', () => {
    it('should fetch all questions and update state', async () => {
      const initialState = store.getState().question;
      expect(initialState.questions).toEqual([]);

      await store.dispatch(fetchQuestions());

      const updatedState = store.getState().question;
      expect(updatedState.loading).toBe(false);
      expect(updatedState.questions.length).toBeGreaterThan(0);
      expect(updatedState.questions[0]).toHaveProperty('_id');
      expect(updatedState.questions[0]).toHaveProperty('title');
    });

    it('should set loading to true while fetching', async () => {
      const promise = store.dispatch(fetchQuestions());

      const pendingState = store.getState().question;
      expect(pendingState.loading).toBe(true);

      await promise;
    });

    it('should clear error on successful fetch', async () => {
      // Set an error state
      store.dispatch({
        type: 'question/fetchQuestions/rejected',
        payload: 'Previous error',
      });

      expect(store.getState().question.error).toBe('Previous error');

      await store.dispatch(fetchQuestions());

      expect(store.getState().question.error).toBe(null);
      expect(store.getState().question.questions.length).toBeGreaterThan(0);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // fetchQuestionById Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('fetchQuestionById', () => {
    it('should fetch a specific question by ID', async () => {
      const questionId = 'question-1';

      await store.dispatch(fetchQuestionById(questionId));

      const state = store.getState().question;
      expect(state.currentQuestion).toBeDefined();
      expect(state.currentQuestion._id).toBe(questionId);
      expect(state.currentQuestion).toHaveProperty('title');
      expect(state.currentQuestion).toHaveProperty('description');
    });

    it('should update currentQuestion in state', async () => {
      expect(store.getState().question.currentQuestion).toBeNull();

      await store.dispatch(fetchQuestionById('question-2'));

      const state = store.getState().question;
      expect(state.currentQuestion).not.toBeNull();
      expect(state.currentQuestion._id).toBe('question-2');
    });

    it('should handle 404 error for non-existent question', async () => {
      await store.dispatch(fetchQuestionById('non-existent-id'));

      const state = store.getState().question;
      expect(state.error).toBeDefined();
      expect(state.loading).toBe(false);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // postQuestion Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('postQuestion', () => {
    it('should create a new question and add to state', async () => {
      const questionData = {
        title: 'New Test Question',
        description: 'This is a test question',
        tags: ['javascript'],
      };

      const initialCount = store.getState().question.questions.length;

      await store.dispatch(postQuestion(questionData));

      const state = store.getState().question;
      expect(state.questions.length).toBeGreaterThan(initialCount);
      expect(state.currentQuestion).toBeDefined();
      expect(state.currentQuestion.title).toBe(questionData.title);
      expect(state.currentQuestion.description).toBe(questionData.description);
    });

    it('should include author info from user state', async () => {
      const questionData = {
        title: 'Author Test Question',
        description: 'Testing author info',
        tags: [],
      };

      await store.dispatch(postQuestion(questionData));

      const state = store.getState().question;
      expect(state.currentQuestion.author).toBeDefined();
      expect(state.currentQuestion.author._id).toBe(mockUsers.user1.userId);
    });

    it('should set voteCount to 0 for new question', async () => {
      const questionData = {
        title: 'Vote Count Test',
        description: 'Testing initial vote count',
        tags: [],
      };

      await store.dispatch(postQuestion(questionData));

      const state = store.getState().question;
      expect(state.currentQuestion.voteCount).toBe(0);
    });

    it('should handle loading state during creation', async () => {
      const questionData = {
        title: 'Loading State Test',
        description: 'Testing loading state',
        tags: [],
      };

      const promise = store.dispatch(postQuestion(questionData));

      const pendingState = store.getState().question;
      expect(pendingState.loading).toBe(true);

      await promise;

      const fulfilledState = store.getState().question;
      expect(fulfilledState.loading).toBe(false);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // voteQuestion Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('voteQuestion', () => {
    it('should upvote a question and update voteCount', async () => {
      const questionId = 'question-1';

      // First fetch the question
      await store.dispatch(fetchQuestionById(questionId));
      const initialVoteCount = store.getState().question.currentQuestion.voteCount;

      // Upvote the question
      await store.dispatch(
        voteQuestion({ questionId, voteType: 'upvote' })
      );

      const state = store.getState().question;
      expect(state.currentQuestion.voteCount).toBe(initialVoteCount + 1);
    });

    it('should downvote a question and decrease voteCount', async () => {
      const questionId = 'question-1';

      // First fetch the question
      await store.dispatch(fetchQuestionById(questionId));
      const initialVoteCount = store.getState().question.currentQuestion.voteCount;

      // Downvote the question
      await store.dispatch(
        voteQuestion({ questionId, voteType: 'downvote' })
      );

      const state = store.getState().question;
      expect(state.currentQuestion.voteCount).toBe(initialVoteCount - 1);
    });

    it('should update question in questions array and currentQuestion', async () => {
      // First fetch all questions
      await store.dispatch(fetchQuestions());
      const initialQuestions = store.getState().question.questions;

      // Fetch specific question
      await store.dispatch(fetchQuestionById('question-1'));

      // Upvote it
      await store.dispatch(
        voteQuestion({ questionId: 'question-1', voteType: 'upvote' })
      );

      const state = store.getState().question;

      // Check if currentQuestion was updated
      expect(state.currentQuestion._id).toBe('question-1');

      // Check if question in questions array was updated
      const updatedQuestion = state.questions.find(
        (q) => q._id === 'question-1'
      );
      expect(updatedQuestion).toBeDefined();
      expect(updatedQuestion.voteCount).toBe(
        initialQuestions.find((q) => q._id === 'question-1').voteCount + 1
      );
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // voteAnswer Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('voteAnswer', () => {
    it('should upvote an answer and update voteCount', async () => {
      const questionId = 'question-1';

      // Fetch question with answers
      await store.dispatch(fetchQuestionById(questionId));

      const currentQuestion = store.getState().question.currentQuestion;
      if (currentQuestion.answers && currentQuestion.answers.length > 0) {
        const answerId = currentQuestion.answers[0]._id;
        const initialVoteCount = currentQuestion.answers[0].voteCount;

        // Upvote the answer
        await store.dispatch(
          voteAnswer({ answerId, voteType: 'upvote' })
        );

        const state = store.getState().question;
        const updatedAnswer = state.currentQuestion.answers.find(
          (a) => a._id === answerId
        );
        expect(updatedAnswer.voteCount).toBe(initialVoteCount + 1);
      }
    });

    it('should downvote an answer and update state', async () => {
      const questionId = 'question-1';

      // Fetch question with answers
      await store.dispatch(fetchQuestionById(questionId));

      const currentQuestion = store.getState().question.currentQuestion;
      if (currentQuestion.answers && currentQuestion.answers.length > 0) {
        const answerId = currentQuestion.answers[0]._id;
        const initialVoteCount = currentQuestion.answers[0].voteCount;

        // Downvote the answer
        await store.dispatch(
          voteAnswer({ answerId, voteType: 'downvote' })
        );

        const state = store.getState().question;
        const updatedAnswer = state.currentQuestion.answers.find(
          (a) => a._id === answerId
        );
        expect(updatedAnswer.voteCount).toBe(initialVoteCount - 1);
      }
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // Complete Question Flow Tests
  // ──────────────────────────────────────────────────────────────────────────

  describe('complete question flow', () => {
    it('should handle full question lifecycle', async () => {
      // 1. Fetch all questions
      await store.dispatch(fetchQuestions());
      let state = store.getState().question;
      expect(state.questions.length).toBeGreaterThan(0);

      // 2. Fetch a specific question
      const targetQuestionId = state.questions[0]._id;
      await store.dispatch(fetchQuestionById(targetQuestionId));
      state = store.getState().question;
      expect(state.currentQuestion._id).toBe(targetQuestionId);

      // 3. Upvote the question
      const initialVoteCount = state.currentQuestion.voteCount;
      await store.dispatch(
        voteQuestion({ questionId: targetQuestionId, voteType: 'upvote' })
      );
      state = store.getState().question;
      expect(state.currentQuestion.voteCount).toBe(initialVoteCount + 1);

      // 4. Post a new question
      const newQuestionData = {
        title: 'New Flow Question',
        description: 'Testing complete flow',
        tags: ['test'],
      };
      await store.dispatch(postQuestion(newQuestionData));
      state = store.getState().question;
      expect(state.questions.some((q) => q.title === newQuestionData.title)).toBe(true);
    });

    it('should maintain error handling throughout flow', async () => {
      // Attempt to fetch non-existent question
      await store.dispatch(fetchQuestionById('invalid-id'));
      let state = store.getState().question;
      expect(state.error).toBeDefined();

      // Successfully fetch questions should clear error
      await store.dispatch(fetchQuestions());
      state = store.getState().question;
      expect(state.error).toBe(null);
      expect(state.questions.length).toBeGreaterThan(0);
    });
  });
});