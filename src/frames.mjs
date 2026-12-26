// Source rectangles include transparent margins around each full figure.
export const frames=[
 [0,445].flatMap(y=>[280,687,1096,1502].map(x=>[x-100,y,200,440])),
 [0,444].flatMap(y=>[0,1,2,3].map(i=>[444*i,y,441,442]))
]
frames.push(
 [4,446].flatMap(y=>[120,560,1002,1448].map(x=>[x,y,212,440])),
 [[45,119,542,440],[679,110,543,478],[61,720,513,505],[652,737,576,479]]
)
