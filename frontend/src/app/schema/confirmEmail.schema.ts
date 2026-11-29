import * as z from "zod";


export const confirmEmailSchema=z.object({
    email: z.email(`enter a valid email`),
    otp: z.string().length(6,`the otp has to be 6 digits`).regex(/^\d{6}$/),
})
export type confirmEmailSchemaType=z.infer<typeof confirmEmailSchema>;