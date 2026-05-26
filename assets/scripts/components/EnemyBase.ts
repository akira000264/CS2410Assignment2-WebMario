import { _decorator, Component, RigidBody2D, Vec2, BoxCollider2D, Contact2DType, IPhysics2DContact, instantiate, Prefab } from "cc";
import { PlayerController } from "./PlayerController";
import { PHYSICS_GROUP } from "../core/PhysicsGroup";
import { FloatingScore } from "./FloatingScore";
import { resolveNormal } from "../core/Helper";
const { ccclass, property } = _decorator;


@ccclass("EnemyBase")
export class EnemyBase extends Component {
    @property
    protected moveSpeed: number = 0.5;

    @property(RigidBody2D)
    rigidBody: RigidBody2D | null = null;

    @property(BoxCollider2D)
    boxCollider: BoxCollider2D | null = null;

    @property(Prefab)
    floatingScorePrefab: Prefab | null = null;

    @property
    scoreValue: number = 100;

    protected _moveDir: number = -1;   // -1 = 向左, 1 = 向右
    protected _isDead: boolean = false;

    onLoad() {
        if (this.boxCollider) {
            this.boxCollider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
            this.boxCollider.on(Contact2DType.PRE_SOLVE, this.onPreSolve, this);
        } else {
            console.warn(`${this.node.name}: BoxCollider2D is not assigned.`);
        }
    }

    update(_dt: number) {
        if (!this.rigidBody) return;
        if (this._isDead) {
            this.rigidBody.linearVelocity = Vec2.ZERO;
            return;
        }

        const vy = this.rigidBody.linearVelocity.y;
        const vx = this._moveDir * this.moveSpeed;

        this.rigidBody.linearVelocity = new Vec2(vx, vy);
    }

    onDestroy() {
        if (this.boxCollider) {
            this.boxCollider.off(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        }
    }

    protected onPreSolve(
        selfCollider: BoxCollider2D,
        otherCollider: BoxCollider2D,
        contact: IPhysics2DContact | null
    ): void {
        if (this._isDead || !contact) return;

        if (otherCollider.group === PHYSICS_GROUP.PLAYER) {
            const player = otherCollider.node.getComponent(PlayerController);
            if (!player) return;

            const normal = resolveNormal(selfCollider, contact);

            if (player.isInvincible && normal.y >= -0.5) {
                contact.disabled = true;
            }
            else if (normal.y >= -0.5) {
                const player = otherCollider.node.getComponent(PlayerController);
                if (player) {
                    player.takeDamage();
                }
            }
        }
    }

    protected onBeginContact(
        selfCollider: BoxCollider2D,
        otherCollider: BoxCollider2D,
        contact: IPhysics2DContact | null
    ): void {
        if (this._isDead || !contact) return;

        if (otherCollider.group === PHYSICS_GROUP.GROUND || otherCollider.group === PHYSICS_GROUP.OBJECT) {
            const normal = resolveNormal(selfCollider, contact);
            if (Math.abs(normal.x) > 0.5) {
                this._moveDir *= -1;
            }
            return;
        }

        if (otherCollider.group === PHYSICS_GROUP.PLAYER) {
            const player = otherCollider.node.getComponent(PlayerController);
            if (!player) {
                console.warn("Collided with player, but PlayerController component not found.");
                return;
            }

            const normal = resolveNormal(selfCollider, contact);
            console.log(`[Goomba] contact with player. Normal: (${normal.x.toFixed(2)}, ${normal.y.toFixed(2)})`);

            if (normal.y < -0.5) {
                player.onStompEnemy();
                this.onStomped();
            }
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

