import { _decorator, Component, Sprite, SpriteAtlas, Vec3, tween } from "cc";
const { ccclass, property } = _decorator;

@ccclass("FloatingScore")
export class FloatingScore extends Component {

    @property(Sprite)
    sprite: Sprite | null = null;

    @property(SpriteAtlas)
    scoreAtlas: SpriteAtlas | null = null;

    public show(score: number): void {
        if (!this.sprite || !this.scoreAtlas) return;
        console.log(`Showing score: ${score}`);
        const frameNum = this.numMap.get(score) || "1";
        const frame = this.scoreAtlas.getSpriteFrame(String(frameNum));
        if (frame) {
            this.sprite.spriteFrame = frame;
        }

        const startPos = this.node.position.clone();
        tween(this.node)
            .to(0.8, { position: new Vec3(startPos.x, startPos.y + 30, startPos.z) })
            .call(() => this.node.destroy())
            .start();
    }

    private numMap = new Map<number, string>([
        [100, "1"],
        [200, "2"],
        [400, "3"],
        [4000, "4"],
        [800, "5"],
        [1000, "6"],
        [2000, "7"],
        [8000, "8"],
    ]);
}