// facebox IMAGE...  -> one line per image: path<TAB>x0,x1,y;x0,x1,y;...  (every face that matters, 0..1 from the top-left:
// left edge, right edge, eye height), biggest first; or path<TAB>none. Like faces.swift (Apple Vision, nothing uploaded),
// but keeps each face apart, so tools/clips.py can tell a duet from a solo when it cuts a vertical clip.
import Foundation
import Vision

for path in CommandLine.arguments.dropFirst() {
  let handler = VNImageRequestHandler(url: URL(fileURLWithPath: path), options: [:])
  let faces = VNDetectFaceRectanglesRequest()
  try? handler.perform([faces])
  var boxes = (faces.results ?? []).map { $0.boundingBox }
  if boxes.isEmpty {   // turned away or in shadow: the upper body instead
    let body = VNDetectHumanRectanglesRequest(); body.upperBodyOnly = true
    try? handler.perform([body])
    boxes = (body.results ?? []).map { b in CGRect(x: b.boundingBox.minX + b.boundingBox.width * 0.25, y: b.boundingBox.maxY - b.boundingBox.height * 0.35, width: b.boundingBox.width * 0.5, height: b.boundingBox.height * 0.35) }
  }
  boxes.sort { $0.width * $0.height > $1.width * $1.height }
  guard let big = boxes.first else { print("\(path)\tnone"); continue }
  // the people the frame is about: faces at least a quarter the size of the biggest (not the audience behind)
  let main = boxes.filter { $0.width * $0.height >= big.width * big.height / 4 }
  print(path + "\t" + main.map { String(format: "%.4f,%.4f,%.4f", Double($0.minX), Double($0.maxX), Double(1 - $0.midY)) }.joined(separator: ";"))
}
