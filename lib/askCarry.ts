/** The question a visitor typed in a free tool, on its way to the booking form. It stays in this tab's memory only:
 *  never in the address, where it would end up in the browser's history and in server logs. */
let carried = "";

export const carryQuestion = (question: string) => { carried = question.trim(); };
export const carriedQuestion = () => carried;
