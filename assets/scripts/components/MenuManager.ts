import { _decorator, Component, director, input, Input, EventKeyboard } from "cc";
const { ccclass, property } = _decorator;

@ccclass("MenuManager")
export class MenuManager extends Component {

    @property
    gameScene: string = "MapSelection";

    private _onKeyDown = () => this.onAnyKey();

    onLoad() {
        input.on(Input.EventType.KEY_DOWN, this._onKeyDown, this);
    }

    onDestroy() {
        input.off(Input.EventType.KEY_DOWN, this._onKeyDown, this);
    }

    private onAnyKey(): void {
        input.off(Input.EventType.KEY_DOWN, this._onKeyDown, this);
        director.loadScene(this.gameScene);
    }
}