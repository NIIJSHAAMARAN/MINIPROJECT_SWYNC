export const fail = (message, status = 400) => { throw Object.assign(new Error(message), { status }); };
export const upcoming = (date, time) => new Date(`${date}T${time}:00+05:30`) > new Date();
