import axiosInstance from '../api/axiosInstance.js';
import { QUESTION_API } from '../config/config.js';

/**
 * Get all questions
 * @returns {Promise<Array>} Array of questions
 */
export const getAllQuestions = async () => {
  const res = await axiosInstance.get(QUESTION_API.GET_ALL);
  return res.data.data;
};

/**
 * Get a single question by ID
 * @param {string} id - Question ID
 * @returns {Promise<Object>} Question object
 */
export const getQuestionById = async (id) => {
  const res = await axiosInstance.get(QUESTION_API.GET_BY_ID(id));
  return res.data.data;
};

/**
 * Upvote a question
 * @param {string} questionId - Question ID
 * @param {string} token - Authorization token
 * @returns {Promise<Object>} Updated question
 */
export const upvoteQuestion = async (questionId, token) => {
  const res = await axiosInstance.post(
    QUESTION_API.UPVOTE(questionId),
    {},
    {
      headers: {
        Authorization: token,
      },
    }
  );
  return res.data.data;
};

/**
 * Downvote a question
 * @param {string} questionId - Question ID
 * @param {string} token - Authorization token
 * @returns {Promise<Object>} Updated question
 */
export const downvoteQuestion = async (questionId, token) => {
  const res = await axiosInstance.post(
    QUESTION_API.DOWNVOTE(questionId),
    {},
    {
      headers: {
        Authorization: token,
      },
    }
  );
  return res.data.data;
};

/**
 * Create a new question
 * @param {Object} questionData - { title, description, tags }
 * @param {string} token - Authorization token
 * @returns {Promise<Object>} Created question
 */
export const createQuestion = async (questionData, token) => {
  const res = await axiosInstance.post(
    QUESTION_API.CREATE,
    questionData,
    {
      headers: {
        Authorization: token,
      },
    }
  );
  return res.data.data;
};

/**
 * Get all answers for a question
 * @param {string} questionId - Question ID
 * @returns {Promise<Array>} Array of answers
 */
export const getAnswersByQuestionId = async (questionId) => {
  const res = await axiosInstance.get(
    QUESTION_API.GET_ANSWERS_BY_QUESTION_ID(questionId)
  );
  return res.data.data;
};

/**
 * Create an answer for a question
 * @param {string} questionId - Question ID
 * @param {string} answerText - Answer text content
 * @param {string} token - Authorization token
 * @returns {Promise<Object>} Created answer
 */
export const createAnswerForQuestion = async (questionId, answerText, token) => {
  const res = await axiosInstance.post(
    QUESTION_API.CREATE_ANSWER_FOR_QUESTION(questionId),
    { answerText },
    {
      headers: {
        Authorization: token,
      },
    }
  );
  return res.data.data;
};