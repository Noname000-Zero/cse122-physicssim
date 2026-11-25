/**
 * Member-owned service interfaces. Implement them in the modules named in docs/modules/.
 * Use api.queryAs and api.transactAs so changes use the shared store and mock states.
 *
 * @typedef {{items: object[], total: number}} PageResult
 * @typedef {{title:string, order:number, courseId:string}} ChapterInput
 * @typedef {{id:string, courseId:string, title:string, order:number, status:'active'|'archived'}} Chapter
 * @typedef {{lessonId:string, front:string, back:string, sourceRefs:string[]}} FlashcardInput
 * @typedef {{lessonId:string, prompt:string, explanation:string, difficulty:string, type:string}} QuestionBase
 *
 * @typedef {object} QuestionService
 * @property {(filters?:object) => Promise<PageResult>} listQuestions
 * @property {(input:QuestionBase & object) => Promise<object>} createQuestion
 * @property {(id:string, input:QuestionBase & object) => Promise<object>} updateQuestion
 * @property {(id:string) => Promise<object>} archiveQuestion
 * @property {(filters?:object) => Promise<PageResult>} listFlashcards
 * @property {(input:FlashcardInput) => Promise<object>} createFlashcard
 * @property {(id:string, input:FlashcardInput) => Promise<object>} updateFlashcard
 * @property {(id:string) => Promise<object>} archiveFlashcard
 *
 * @typedef {object} ChapterService
 * @property {(courseId:string) => Promise<PageResult>} listChapters
 * @property {(input:ChapterInput) => Promise<Chapter>} createChapter
 * @property {(id:string, input:{title:string}) => Promise<Chapter>} updateChapter
 * @property {(courseId:string, orderedIds:string[]) => Promise<PageResult>} reorderChapters
 * @property {(id:string, options?:{acknowledgeLinkedLessons:boolean}) => Promise<Chapter>} archiveChapter
 */
export const memberMounts={
  questions:'[data-member-module="questions"]',
  flashcards:'[data-member-module="flashcards"]',
  chapters:'[data-member-module="chapters"]'
};

