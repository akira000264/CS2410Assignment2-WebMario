import { KeyAction } from "./InputController";
import { PlayerConfig } from "../components/PlayerConfig";

export class PlayerPhysics {
    private playerConfig: PlayerConfig | null = null;

    constructor(ctx: PlayerConfig) {
        this.playerConfig = ctx;
    };

}