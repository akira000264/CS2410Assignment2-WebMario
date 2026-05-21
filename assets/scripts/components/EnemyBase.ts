import { _decorator, Component, RigidBody2D, Vec2, BoxCollider2D, Contact2DType, IPhysics2DContact } from "cc";
import { PlayerController } from "./PlayerController";
const { ccclass, property } = _decorator;


@ccclass("EnemyBase")
export class EnemyBase extends Component {
    @property
    protected moveSpeed: number = 0.5;

    @property(RigidBody2D)
    rigidBody: RigidBody2D | null = null;

    @property(BoxCollider2D)
    boxCollider: BoxCollider2D | null = null;

    protected _moveDir: number = -1;   // -1 = 向左, 1 = 向右
    protected _isDead: boolean = false;

    onLoad() {
        if (this.boxCollider) {
            this.boxCollider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        } else {
            console.warn(`${this.node.name}: BoxCollider2D is not assigned.`);
        }
    }

    update(_dt: number) {
        if (this._isDead || !this.rigidBody) return;

        const vy = this.rigidBody.linearVelocity.y;
        this.rigidBody.linearVelocity = new Vec2(this._moveDir * this.moveSpeed, vy);
    }

    onDestroy() {
        if (this.boxCollider) {
            this.boxCollider.off(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        }
    }


    protected onBeginContact(
        selfCollider: BoxCollider2D,
        otherCollider: BoxCollider2D,
        contact: IPhysics2DContact | null
    ) {
        if (this._isDead || !contact) return;

        const normal = contact.getWorldManifold().normal;

        // ── 撞牆反向 ──
        // normal.x 絕對值大 → 水平碰撞 → 反向
        if (Math.abs(normal.x) > 0.5) {
            this._moveDir *= -1;
            return;
        }

        // ── 與玩家互動 ──
        const player = otherCollider.node.getComponent(PlayerController);
        if (!player) return;

        const playerY = otherCollider.node.worldPosition.y;
        const enemyY = selfCollider.node.worldPosition.y;
        const isStomped = playerY > enemyY + 8;   // 8px 容錯

        if (isStomped) {
            player.onStompEnemy();
            this.onStomped();
        } else {
            player.takeDamage();
        }

    }

    protected onStomped(): void {
        this._isDead = true;
        if (this.rigidBody) {
            this.rigidBody.linearVelocity = Vec2.ZERO;
        }
        this.node.destroy();
    }
}