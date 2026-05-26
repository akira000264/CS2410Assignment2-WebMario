import { _decorator, Sprite, BoxCollider2D, Contact2DType, IPhysics2DContact } from "cc";
import { QuestionBlock } from "./QuestionBlock";
import { PlayerController } from "./PlayerController";
import { PHYSICS_GROUP } from "../core/PhysicsGroup";
const { ccclass } = _decorator;

@ccclass("HiddenBlock")
export class HiddenBlock extends QuestionBlock {

    private _revealed: boolean = false;

    onLoad() {
        super.onLoad();
        this.setSprite(false);

        if (this.boxCollider) {
            this.boxCollider.sensor = true;
            this.boxCollider.apply();
        }
    }

    start() {
    }

    protected override onBeginContact(
        selfCollider: BoxCollider2D,
        otherCollider: BoxCollider2D,
        contact: IPhysics2DContact | null
    ): void {
        if (this._triggered || !contact) return;
        if (otherCollider.group !== PHYSICS_GROUP.PLAYER) return;

        const blockAABB = selfCollider.worldAABB;
        const otherAABB = otherCollider.worldAABB;

        const blockBottomY = blockAABB.y;
        const playerTopY = otherAABB.y + otherAABB.height;
        const player = otherCollider.getComponent(PlayerController);
        const vy = player?.rigidBody?.linearVelocity.y ?? 0;
        const threshold = 2;

        const overlapLeft = Math.max(blockAABB.x, otherAABB.x);
        const overlapRight = Math.min(blockAABB.x + blockAABB.width, otherAABB.x + otherAABB.width);
        const overlapWidth = overlapRight - overlapLeft;

        // 重疊比例（相對於玩家寬度）
        const overlapRatio = overlapWidth / otherAABB.width;

        const minOverlapRatio = 0.3; // 至少 30% 才算

        const isFromBelow = vy > 0
            && playerTopY <= blockBottomY + threshold
            && overlapRatio >= minOverlapRatio;

        // // 取得磚塊底部 Y 和玩家頂部 Y
        // const blockBottomY = this.node.worldPosition.y
        //     - (this.boxCollider?.size.y ?? 0) * 0.5;

        // const otherSize = otherCollider.size;
        // const playerTopY = otherCollider.node.worldPosition.y
        //     + otherSize.y * 0.5;


        // const player = otherCollider.getComponent(PlayerController);
        // const vy = player?.rigidBody?.linearVelocity.y ?? 0;

        // const isFromBelow = vy > 0 && playerTopY <= blockBottomY + 8;

        console.log(`blockBottomY: ${blockBottomY.toFixed(1)}, playerTopY: ${playerTopY.toFixed(1)}, isFromBelow: ${isFromBelow}`);

        if (!isFromBelow) return;

        if (!this._revealed) {
            this.reveal();
        }

        this.trigger(player);
    }

    private reveal(): void {
        this._revealed = true;

        this.setSprite(true);
        this.blockAnimation?.play("question");

        if (this.boxCollider) {
            this.scheduleOnce(() => {
                this.boxCollider!.sensor = false;
                this.boxCollider!.apply();
            }, 0);
        }
    }

    private setSprite(visible: boolean): void {
        const sprite = this.getComponentInChildren(Sprite);
        if (sprite) {
            sprite.enabled = visible;
        } else {
            console.warn("HiddenBlock: Sprite component not found on node.");
        }
    }
}