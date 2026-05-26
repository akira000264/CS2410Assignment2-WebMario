import { BoxCollider2D, IPhysics2DContact } from "cc";

export function resolveNormal(
    selfCollider: BoxCollider2D,
    contact: IPhysics2DContact
): { x: number; y: number } {
    const n = contact.getWorldManifold().normal;
    const isA = selfCollider === contact.colliderA;
    return isA ? { x: -n.x, y: -n.y } : { x: n.x, y: n.y };
}