import { _decorator, Component, BoxCollider2D, Contact2DType, IPhysics2DContact, Prefab, instantiate, Vec3, tween, Animation } from "cc";
import { PlayerController } from "./PlayerController";
import { PHYSICS_GROUP } from "../core/PhysicsGroup";
import { Mushroom } from "./Mashroom";
import { resolveNormal } from "../core/Helper";
import { AudioManager, SFX } from "./AudioManager";
const { ccclass, property } = _decorator;

export enum SpawnItemType {
    MUSHROOM,
    COIN
}

@ccclass("QuestionBlock")
export class QuestionBlock extends Component {

    @property(Animation)
    blockAnimation: Animation | null = null;

    @property(Prefab)
    mushroomPrefab: Prefab | null = null;

    @property(Prefab)
    coinPrefab: Prefab | null = null;

    @property
    spawnWhat: SpawnItemType = SpawnItemType.MUSHROOM;

    @property
    bumpOffset: number = 8;

    @property(BoxCollider2D)
    boxCollider: BoxCollider2D | null = null;

    protected _triggered: boolean = false;

    onLoad() {
        const animations = this.blockAnimation?.clips.map(clip => clip.name) ?? [];
        console.log(`QuestionBlock animations: ${animations.join(",")}`);

        if (this.boxCollider) {
            this.boxCollider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        }
    }

    start() {
        this.blockAnimation?.play("question");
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
    ): void {
        if (this._triggered || !contact) return;
        if (otherCollider.group !== PHYSICS_GROUP.PLAYER) return;

        const normal = resolveNormal(selfCollider, contact);
        if (normal.y < 0.5) return;

        this.trigger(otherCollider.getComponent(PlayerController));
    }

    protected trigger(player: PlayerController | null): void {
        this._triggered = true;
        this.playBumpTween();
        this.spawnItem(player);
    }

    private playBumpTween(): void {
        const originPos = this.node.position.clone();

        tween(this.node)
            .to(0.08, { position: new Vec3(originPos.x, originPos.y + this.bumpOffset, originPos.z) })
            .to(0.08, { position: originPos })
            .call(() => {
                this.blockAnimation?.play("empty");
            })
            .start();
    }

    private spawnItem(player: PlayerController | null): void {
        const prefab = (this.spawnWhat === SpawnItemType.MUSHROOM) ? this.mushroomPrefab : this.coinPrefab;
        if (!prefab) return;

        const item = instantiate(prefab);

        const pos = this.node.worldPosition.clone();
        pos.y += this.boxCollider?.size.y ?? 16;

        if (this.spawnWhat === SpawnItemType.MUSHROOM && player) {
            const playerX = player.node.worldPosition.x;
            const blockX = this.node.worldPosition.x;
            const dir = playerX > blockX ? -1 : 1;
            const mushroom = item.getComponent("Mushroom") as Mushroom | null;
            mushroom?.setMoveDir(dir);
            if (mushroom) {
                AudioManager.instance?.playSFX(SFX.POWER_UP_APPEAR);
            }
        }
        else if (this.spawnWhat === SpawnItemType.COIN) {
            AudioManager.instance?.playSFX(SFX.COIN);
        }

        this.scheduleOnce(() => {
            this.node.parent?.addChild(item);
            item.setWorldPosition(pos);
        }, 0);
    }
}