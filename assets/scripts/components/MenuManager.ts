import { _decorator, Component, director, input, Input, EventKeyboard } from "cc";
import { AudioManager } from "./AudioManager";
const { ccclass, property } = _decorator;

@ccclass("MenuManager")
export class MenuManager extends Component {

    @property
    isGameOver: boolean = false;

    @property
    gameScene: string = "MapSelection";

    private _onKeyDown = () => this.onAnyKey();

    onLoad() {
        input.on(Input.EventType.KEY_DOWN, this._onKeyDown, this);
        input.on(Input.EventType.MOUSE_DOWN, this._onKeyDown, this);
    }

    start() {
        const am = AudioManager.instance;
        if (am) {
            if (this.isGameOver) {
                am.playBGM(am.bgmGameOver, true);
            } else {
                am.playBGM(am.bgm1, true);
            }

        }
    }

    onDestroy() {
        input.off(Input.EventType.KEY_DOWN, this._onKeyDown, this);
        input.off(Input.EventType.MOUSE_DOWN, this._onKeyDown, this);
    }

    private onAnyKey(): void {
        input.off(Input.EventType.KEY_DOWN, this._onKeyDown, this);
        director.loadScene(this.gameScene);
    }
}