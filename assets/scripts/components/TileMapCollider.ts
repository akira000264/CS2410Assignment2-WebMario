import {
    _decorator, Component, TiledMap, TiledLayer,
    Node, BoxCollider2D, RigidBody2D, ERigidBody2DType,
    CCString
} from "cc";
import { PHYSICS_GROUP } from "../core/PhysicsGroup";

const { ccclass, property } = _decorator;

@ccclass("TiledMapCollider")
export class TiledMapCollider extends Component {

    @property(TiledMap)
    tiledMap: TiledMap | null = null;

    @property([CCString])
    collisionLayers: string[] = ["ground", "pipe", "block"];

    onLoad() {
        console.log("TiledMapCollider onLoad");
        if (!this.tiledMap) return;
        for (const layerName of this.collisionLayers) {
            const layer = this.tiledMap.getLayer(layerName);
            if (layer) {
                this.buildCollision(layer);
            } else {
                console.warn(`Layer "${layerName}" not found.`);
            }
        }
    }

    private buildCollision(layer: TiledLayer): void {
        const tileSize = this.tiledMap!.getTileSize();
        const mapSize = layer.getLayerSize();

        console.log(`Building collision for layer "${layer.node.name}" with size ${mapSize.width}x${mapSize.height}`);

        for (let row = 0; row < mapSize.height; row++) {
            for (let col = 0; col < mapSize.width; col++) {

                const gid = layer.getTileGIDAt(col, row);
                if (gid === 0) continue;

                const tiledTile = layer.getTiledTileAt(col, row, true);
                if (!tiledTile || !tiledTile.node) continue;

                const colNode = tiledTile.node;

                if (!colNode.getComponent(RigidBody2D)) {
                    const rb = colNode.addComponent(RigidBody2D);
                    rb.type = ERigidBody2DType.Static;

                    const collider = colNode.addComponent(BoxCollider2D);
                    collider.size.set(tileSize.width, tileSize.height);

                    // 這裡記得確保 PHYSICS_GROUP 已經正確 import
                    // 如果這層是 ground，你可能需要額外用 layerName 判斷來給不同的 group
                    collider.group = PHYSICS_GROUP.GROUND;

                    collider.apply(); // 更新碰撞盒大小
                }
            }
        }
    }
}