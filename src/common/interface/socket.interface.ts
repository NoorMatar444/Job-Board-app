import { Socket } from "socket.io";
import { HydratedUser } from "../../model/user.model.js";
import { JwtPayload } from "jsonwebtoken";

export class SocketAuthType extends Socket {
    declare handshake: Socket['handshake'] & {
        auth: {
            token?: string;
        }
    };
    declare data: {
        user: HydratedUser;
        verifiedToken: JwtPayload;
    };
}