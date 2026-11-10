import { Composition } from "remotion";
import { CloudFlight } from "./CloudFlight";
import { DURATION, FPS, HEIGHT, W, WIDTH } from "./storyboard";
import { SenIzlerken } from "./watch/SenIzlerken";

// 1080x1920 olarak tasarlanır; 4K için render'da --scale=2 kullanılır (2160x3840).
export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="CloudFlight"
      component={CloudFlight}
      durationInFrames={DURATION}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="SenIzlerken"
      component={SenIzlerken}
      durationInFrames={W.fps * W.seconds}
      fps={W.fps}
      width={W.width}
      height={W.height}
    />
  </>
);
