import { _decorator, Component, Node, Vec3 } from "cc";
const { ccclass, property } = _decorator;

@ccclass("CameraFollow")
export class CameraFollow extends Component {

    @property(Node)
    target: Node | null = null;

    @property
    offsetX: number = 0;

    @property
    offsetY: number = 0;

    @property
    minX: number = 640;

    @property
    maxX: number = 5376;

    @property
    minY: number = 0;

    @property
    maxY: number = 720;

    update(_dt: number) {
        if (!this.target) return;

        const targetPos = this.target.worldPosition;

        const x = Math.max(this.minX, Math.min(targetPos.x + this.offsetX, this.maxX));
        const y = Math.max(this.minY, Math.min(targetPos.y + this.offsetY, this.maxY));

        this.node.setWorldPosition(new Vec3(x, y, this.node.worldPosition.z));


    }
}