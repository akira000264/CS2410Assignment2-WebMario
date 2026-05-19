import { _decorator, Component } from "cc";

const { ccclass, property } = _decorator;

@ccclass("PlayerConfig")
export class PlayerConfig extends Component {
    @property maxSpeed: number = 300;
    @property acceleration: number = 1800;
    @property friction: number = 1600;

    @property jumpForce: number = 680;
    @property jumpHoldForce: number = 900;
    @property jumpHoldMaxTime: number = 0.22;
    @property riseGravity: number = 2800;
    @property fallGravity: number = 5000;
    @property maxFallSpeed: number = -900;
}
