// マイクの音を 1024 サンプルずつまとめてメインへ渡す（16kHz への変換は recorder.ts）。
// frame は最初のサンプルの番号（AudioContext の時計）。メイン側で飛びがないかを確かめ、音の欠けを数える。
registerProcessor('comu-capture', class extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buf = new Float32Array(1024);
    this.n = 0;
    this.frame = -1;
  }
  process(inputs) {
    const c = inputs[0] && inputs[0][0];
    if (!c) return true;
    for (let i = 0; i < c.length; i++) {
      if (this.n === 0) this.frame = currentFrame + i;
      this.buf[this.n++] = c[i];
      if (this.n === this.buf.length) {
        this.port.postMessage({ pcm: this.buf, frame: this.frame }, [this.buf.buffer]);
        this.buf = new Float32Array(1024);
        this.n = 0;
      }
    }
    return true;
  }
});
