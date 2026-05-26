import { _decorator, Component, director, input, Input, Button } from "cc";
import { AudioManager } from "./AudioManager";
const { ccclass, property } = _decorator;


@ccclass("LevelSelectManager")
export class LevelSelectManager extends Component {

    @property(Button)
    level1Button: Button | null = null;

    @property(Button)
    level2Button: Button | null = null;

    @property
    level1Scene: string = "Game1-1";

    @property
    level2Scene: string = "Game1-2";

    onLoad() {
        this.level1Button?.node.on(Button.EventType.CLICK, this.onLevel1Click, this);
        this.level2Button?.node.on(Button.EventType.CLICK, this.onLevel2Click, this);
    }

    onDestroy() {

    }

    start() {
        const am = AudioManager.instance;
        if (am) {
            am.playBGM(am.bgm1, true);
        }
    }

    private onLevel1Click(): void {
        director.loadScene(this.level1Scene);
    }

    private onLevel2Click(): void {
        director.loadScene(this.level2Scene);
    }
}