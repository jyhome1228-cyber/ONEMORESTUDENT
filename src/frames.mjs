// Source rectangles include transparent margins around each full figure.
export const frames=[
 [0,445].flatMap(y=>[280,687,1096,1502].map(x=>[x-100,y,200,440])),
 [0,444].flatMap(y=>[0,1,2,3].map(i=>[444*i,y,441,442]))
]
