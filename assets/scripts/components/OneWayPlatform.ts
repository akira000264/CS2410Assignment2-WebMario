import { _decorator, Component, BoxCollider2D, Contact2DType, IPhysics2DContact } from "cc";
import { PHYSICS_GROUP } from "../core/PhysicsGroup";
import { resolveNormal } from "../core/Helper";
const { ccclass, property } = _decorator;

@ccclass("OneWayPlatform")
export class OneWayPlatform extends Component {

    @property(BoxCollider2D)
    boxCollider: BoxCollider2D | null = null;

    onLoad() {
        if (this.boxCollider) {
            this.boxCollider.on(Contact2DType.PRE_SOLVE, this.onPreSolve, this);
        }
        console.log(`${this.node.name}: OneWayPlatform loaded. BoxCollider2D assigned: ${!!this.boxCollider}`);
    }

    onDestroy() {
        if (this.boxCollider) {
            this.boxCollider.off(Contact2DType.PRE_SOLVE, this.onPreSolve, this);
        }
    }

    private onPreSolve(
        selfCollider: BoxCollider2D,
        otherCollider: BoxCollider2D,
        contact: IPhysics2DContact | null
    ): void {
        if (!contact) {
            console.warn("OneWayPlatform onPreSolve called with null contact");
            return;
        }
        if (otherCollider.group !== PHYSICS_GROUP.PLAYER) {
            return;
        }

        const normal = resolveNormal(selfCollider, contact);
        if (normal.y > 0.5 || normal.x > 0.5 || normal.x < -0.5) {
            contact.disabled = true;
            console.log("OneWayPlatform: Contact disabled for player moving up through platform");
        }
    }
}