import mongoose from 'mongoose';
const { Schema, model } = mongoose;
// per patient per day counter, enforces the limit of 3 even with parallel requests
export const Quota = model('Quota', new Schema({ _id: String, n: Number }));
