import {NextRequest} from "next/server";

export function isAuthorized(request: NextRequest, secret: string): boolean {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return false;
    }
    const token = authHeader.substring(7);
    return token === secret;
}
