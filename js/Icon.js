import { html, store } from './dc.js';

const C=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const E=(x,y,a,b)=>`M${x-a} ${y}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0Z`;
const R=(x,y,w,h,r)=>`M${x+r} ${y}h${w-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${h-2*r}a${r} ${r} 0 0 1 ${-r} ${r}h${2*r-w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2*r-h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
const K='#3B3B45',W='#FFFFFF',SK='#F2C9A0',RED='#E5534B',GRN='#5DAE5B',YEL='#F6D04D',FACE='#FFD66B',BLU='#6FB7E8',LBL='#BFE6F7',ORG='#F59A3E',BRN='#7A4A2A',TAN='#E2B66A',PUR='#8E5CC7',PNK='#F6B6C8',BEAR='#C68A5A',CRM='#EED2B4',DOT='#B8873A',HOLE='#E0A92E',GRY='#C9CED6';
const face=(f)=>[[C(50,50,36),f||FACE,1]];
const LIB={
 iwant:[[R(29,24,10,34,5),SK,1],[R(39,16,10,40,5),SK,1],[R(49,18,10,38,5),SK,1],[R(59,26,10,32,5),SK,1],['M33 62L17 50a5 5 0 0 1 7-8L38 52Z',SK,1],[R(29,44,40,42,14),SK,1]],
 more:[['M41 16h18v25h25v18H59v25H41V59H16V41h25Z',GRN,1]],
 help:[[C(50,50,34)+C(50,50,15),RED,1],[R(44,17,12,17,2),W,0],[R(44,66,12,17,2),W,0],[R(17,44,17,12,2),W,0],[R(66,44,17,12,2),W,0]],
 alldone:[[R(22,12,6,78,3),K,1],['M28 16H80L70 32L80 48H28Z',GRN,1]],
 yes:[[C(50,50,34),GRN,1],['M30 50l8-8 9 9 17-19 8 8-25 26Z',W,0]],
 no:[[C(50,50,34),RED,1],['M35 29l15 15 15-15 6 6-15 15 15 15-6 6-15-15-15 15-6-6 15-15-15-15Z',W,0]],
 apple:[[R(48,14,5,18,2.5),BRN,1],['M53 26c3-9 13-12 19-10c-3 9-11 12-19 10Z',GRN,1],['M50 32c-10-8-32-6-32 18c0 20 14 36 23 36c4 0 6-2 9-2s5 2 9 2c9 0 23-16 23-36c0-24-22-26-32-18Z',RED,1],[E(36,46,5,8),'#F28A83',0]],
 banana:[['M20 24c2 34 28 56 62 44c5-2 5-8 0-8c-28 6-42-14-48-36c-2-7-14-7-14 0Z',YEL,1],[R(17,15,10,10,3),'#8A6A2A',1]],
 grapes:[['M50 26c2-10 12-14 20-12c-2 9-10 13-20 12Z',GRN,1],[C(39,34,11),PUR,1],[C(61,34,11),PUR,1],[C(28,52,11),PUR,1],[C(50,52,11),PUR,1],[C(72,52,11),PUR,1],[C(39,70,11),PUR,1],[C(61,70,11),PUR,1],[C(50,86,10),PUR,1]],
 crackers:[[R(20,20,60,60,8),TAN,1],[C(36,36,3.5),DOT,0],[C(64,36,3.5),DOT,0],[C(50,50,3.5),DOT,0],[C(36,64,3.5),DOT,0],[C(64,64,3.5),DOT,0]],
 cheese:[['M14 72L86 72L86 46L30 30Z','#F7CB4D',1],[C(44,56,6),HOLE,0],[C(66,60,4.5),HOLE,0],[C(72,48,3.5),HOLE,0],[C(30,64,3),HOLE,0]],
 cereal:[[C(30,32,12)+C(30,32,5),TAN,1],[C(58,26,11)+C(58,26,4.6),TAN,1],[C(80,46,11)+C(80,46,4.6),TAN,1],[C(46,52,13)+C(46,52,5.5),TAN,1],[C(20,64,11)+C(20,64,4.6),TAN,1],[C(66,70,12)+C(66,70,5),TAN,1],[C(38,82,10)+C(38,82,4.2),TAN,1]],
 nuggets:[['M14 46c0-12 14-18 26-14c10 3 14 12 10 20c-4 9-16 12-26 9c-7-2-10-8-10-15Z','#E2A748',1],['M52 30c6-8 22-8 30 0c7 7 4 18-6 21c-9 3-21 1-25-6c-2-5-2-10 1-15Z','#E2A748',1],['M34 66c4-8 18-10 28-6c9 4 10 14 3 20c-8 6-22 6-29 0c-4-4-5-9-2-14Z','#E2A748',1],[C(24,44,1.8),'#C98A2E',0],[C(34,50,1.8),'#C98A2E',0],[C(62,34,1.8),'#C98A2E',0],[C(72,42,1.8),'#C98A2E',0],[C(44,70,1.8),'#C98A2E',0],[C(56,74,1.8),'#C98A2E',0]],
 meatballs:[[E(50,80,40,8),'#E8E1D6',0],[C(32,58,16),'#8A4B2E',1],[C(64,52,17),'#8A4B2E',1],[C(48,74,14),'#8A4B2E',1],[E(30,50,7,3),RED,0],[E(62,43,8,3.5),RED,0],[E(46,67,6,2.6),RED,0]],
 toycars:[['M30 44c2-12 8-16 20-16s18 4 20 16Z','#4F8FD9',1],[R(14,42,72,22,11),'#4F8FD9',1],['M36 42c2-7 6-9 14-9s12 2 14 9Z',LBL,0],[C(30,66,10),K,1],[C(70,66,10),K,1],[C(30,66,4),YEL,0],[C(70,66,4),YEL,0]],
 minipets:[['M66 78c10 2 18-4 16-16l-5 1c1 8-4 11-11 10Z','#F2A65E',1],['M37 32l2-14 9 9Z','#F2A65E',1],['M63 32l-2-14-9 9Z','#F2A65E',1],[E(50,68,20,18),'#F2A65E',1],[C(50,40,16),'#F2A65E',1],[C(44,40,2.2),K,0],[C(56,40,2.2),K,0],[E(50,46,2.5,1.8),PNK,0]],
 lego:[[R(20,32,12,12,3),RED,1],[R(36,32,12,12,3),RED,1],[R(52,32,12,12,3),RED,1],[R(68,32,12,12,3),RED,1],[R(14,42,72,40,6),RED,1],[R(14,42,72,6,3),'#F07A72',0]],
 figures:[[R(39,60,9,28,4),K,1],[R(52,60,9,28,4),K,1],[R(27,34,10,26,5),BLU,1],[R(63,34,10,26,5),BLU,1],[R(38,32,24,30,6),BLU,1],[R(38,55,24,5,2),YEL,0],[C(32,62,5),SK,1],[C(68,62,5),SK,1],[C(50,21,10),SK,1]],
 wow:[[(()=>{let d='';for(let i=0;i<24;i++){const r=i%2?30:44;const a=Math.PI*i/12-Math.PI/2;d+=(i?'L':'M')+(50+r*Math.cos(a)).toFixed(1)+' '+(50+r*Math.sin(a)).toFixed(1);}return d+'Z';})(),ORG,1],[C(50,50,24),FACE,1],[C(42,44,3.5),K,0],[C(58,44,3.5),K,0],[E(50,59,6,8),K,0]],
 orangefruit:[[C(50,56,32),ORG,1],[E(38,44,7,4.5),'#FFC07A',0],[C(60,66,1.6),'#D97E22',0],[C(66,56,1.6),'#D97E22',0],[C(54,74,1.6),'#D97E22',0],[R(48,16,4,10,2),BRN,1],['M51 24c4-9 14-12 20-10c-3 9-12 12-20 10Z',GRN,1]],
 raisins:[[E(32,38,12,9),'#5B3A52',1],[E(62,32,11,8),'#5B3A52',1],[E(46,58,12,9),'#5B3A52',1],[E(74,60,11,9),'#5B3A52',1],[E(26,72,10,8),'#5B3A52',1],[E(58,80,12,8),'#5B3A52',1],[R(26,36,11,2.5,1.2),'#80587A',0],[R(57,30,10,2.5,1.2),'#80587A',0],[R(40,56,11,2.5,1.2),'#80587A',0],[R(69,58,10,2.5,1.2),'#80587A',0],[R(21,70,9,2.5,1.2),'#80587A',0],[R(52,78,11,2.5,1.2),'#80587A',0]],
 toast:[['M20 86V46C9 42 10 16 30 13C40 11 46 15 50 17C54 15 60 11 70 13C90 16 91 42 80 46V86Z','#C98A4A',1],['M27 80V43C18 39 19 21 32 19C40 18 46 21 50 23C54 21 60 18 68 19C81 21 82 39 73 43V80Z','#F3D49A',0],[R(40,46,20,15,4),'#FFE680',1],[R(44,49,8,3,1.5),'#FFF6C2',0]],
 pb:[[R(26,12,48,15,5),BLU,1],[R(22,25,56,63,11),'#B8773A',1],[R(28,42,44,28,6),W,0],[E(43,56,7,8.5),TAN,1],[E(57,56,7,8.5),TAN,1],[E(43,56,3,4),'#C9963F',0],[E(57,56,3,4),'#C9963F',0],[E(31,36,3,6),'rgba(255,255,255,0.35)',0]],
 jelly:[[R(26,12,48,15,5),YEL,1],[R(22,25,56,63,11),'#7B3FA0',1],[R(28,42,44,28,6),W,0],[C(44,52,5),PUR,1],[C(56,52,5),PUR,1],[C(50,62,5),PUR,1],['M50 44c2-5 7-7 11-6c-1 5-6 7-11 6Z',GRN,0],[E(31,36,3,6),'rgba(255,255,255,0.35)',0]],
 peas:[['M8 62C22 30 64 20 92 32C80 66 38 78 8 62Z',GRN,1],['M17 59C31 41 62 33 83 36C72 58 42 66 17 59Z','#B7E09A',0],[C(31,55,8),'#4E9E4C',1],[C(48,50,8.5),'#4E9E4C',1],[C(66,44,8),'#4E9E4C',1],[E(29,52,2.5,1.8),'rgba(255,255,255,0.5)',0],[E(46,47,2.5,1.8),'rgba(255,255,255,0.5)',0],[E(64,41,2.5,1.8),'rgba(255,255,255,0.5)',0],['M86 32c4-6 8-9 8-14c-4 2-8 6-10 12Z',GRN,1]],
 corn:[[E(50,46,16,36),YEL,1],['M40.6 20a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM47.6 20a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM54.6 20a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM40.6 27a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM47.6 27a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM54.6 27a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM40.6 34a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM47.6 34a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM54.6 34a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM40.6 41a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM47.6 41a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM54.6 41a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM40.6 48a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM47.6 48a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM54.6 48a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM40.6 55a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM47.6 55a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM54.6 55a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM40.6 62a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM47.6 62a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM54.6 62a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM40.6 69a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM47.6 69a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM54.6 69a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM40.6 76a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM47.6 76a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0ZM54.6 76a2.4 2.6 0 1 0 4.8 0a2.4 2.6 0 1 0 -4.8 0Z','#E2AE2C',0],['M50 90C28 82 18 58 24 32C34 50 42 70 50 90Z',GRN,1],['M50 90C72 82 82 58 76 32C66 50 58 70 50 90Z','#4E9E4C',1]],
 juice:[['M56 22L61 6l5 1-4 15Z',RED,1],[R(28,22,44,66,6),ORG,1],[R(34,46,32,28,5),'#FFE2B8',0],[C(50,60,8),ORG,0],[R(49,48,3,5,1.5),GRN,0]],
 water:[['M26 18h48l-6 70H32Z','#E3F2FA',1],['M29.5 42h41l-4 44H33.5Z',BLU,0]],
 puzzle:[['M28 30h12a10 10 0 1 1 20 0h12a6 6 0 0 1 6 6v10a10 10 0 1 1 0 20v10a6 6 0 0 1-6 6H28a6 6 0 0 1-6-6V36a6 6 0 0 1 6-6Z',GRN,1]],
 tablet:[[R(10,22,80,56,9),K,1],[R(17,28,66,44,3),'#8FD3F4',0],['M17 72V60l14-12 12 10 10-7 14 13 16-6V72Z',GRN,0],[C(70,38,5),FACE,0]],
 tv:[[R(12,24,76,54,9),K,1],[R(19,31,62,40,4),'#8FD3F4',0],['M50 40l3.5 7 7.5 1-5.5 5 1.5 7.5-7-3.5-7 3.5 1.5-7.5-5.5-5 7.5-1Z',FACE,0],[R(34,80,32,7,3.5),K,1]],
 ball:[[C(50,50,34),RED,1],['M19 37Q50 55 81 37L83.5 47Q50 66 16.5 47Z',W,0],[E(38,28,7,4),'#F28A83',0]],
 blocks:[[R(16,52,32,32,5),BLU,1],[R(52,52,32,32,5),YEL,1],[R(34,18,32,32,5),RED,1]],
 bubbles:[[C(40,58,24),LBL,1],[C(70,32,14),LBL,1],[C(76,74,9),LBL,1],[E(31,49,6,4),W,0],[E(65,27,4,2.5),W,0]],
 book:[['M8 30V84c16-4 30-2 42 6c12-8 26-10 42-6V30Z',BLU,1],['M50 30C40 20 26 19 14 22V78C26 75 40 76 50 84Z',W,1],['M50 30C60 20 74 19 86 22V78C74 75 60 76 50 84Z',W,1],[R(21,34,20,3,1.5),GRY,0],[R(21,44,20,3,1.5),GRY,0],[R(59,34,20,3,1.5),GRY,0],[R(59,44,20,3,1.5),GRY,0]],
 drum:[['M24 14l3-3 26 28-3 3Z',BRN,1],['M76 14l-3-3-26 28 3 3Z',BRN,1],[R(20,46,60,36,8),RED,1],[R(20,70,60,5,2),FACE,0],[E(50,46,30,9),'#F7E3C4',1]],
 happy:face().concat([[C(37,42,4.5),K,0],[C(63,42,4.5),K,0],['M32 58Q50 80 68 58Q50 66 32 58Z',K,0]]),
 sad:face().concat([[C(37,44,4.5),K,0],[C(63,44,4.5),K,0],['M34 72Q50 56 66 72Q50 64 34 72Z',K,0],['M66 52c-3 5-4 9 0 10c4-1 3-5 0-10Z',BLU,0]]),
 mad:face('#F7A86B').concat([['M27 33L43 40l-1.5 4L25.5 37Z',K,0],['M73 33L57 40l1.5 4L74.5 37Z',K,0],[C(37,48,4.5),K,0],[C(63,48,4.5),K,0],[R(36,64,28,6,3),K,0]]),
 tired:face().concat([[R(30,44,14,4,2),K,0],[R(56,44,14,4,2),K,0],[E(50,64,6,7),K,0],['M70 8h14v3l-9 9h9v3H70v-3l9-9h-9Z','#7C8BD6',0]]),
 hurt:face().concat([[R(31,42,12,4,2),K,0],[R(57,42,12,4,2),K,0],['M36 68Q50 58 64 68Q50 64 36 68Z',K,0],['M58 22l16 7-4 9-16-7Z','#E9B98A',1]]),
 scared:face().concat([[C(37,42,7),W,0],[C(63,42,7),W,0],[C(37,43,3.5),K,0],[C(63,43,3.5),K,0],[E(50,66,7,9),K,0]]),
 home:[[R(22,46,56,40,3),'#FFFFFF',1],['M12 50L50 16L88 50Z',RED,1],[R(43,62,14,24,3),BRN,0],[R(28,58,10,10,2),LBL,0],[R(62,58,10,10,2),LBL,0]],
 outside:[[C(82,16,9),FACE,0],[R(10,84,80,6,3),GRN,0],[R(44,54,12,32,3),BRN,1],[C(50,40,26),GRN,1]],
 park:[['M18 88L35 14H65L82 88H75L60 22H40L25 88Z',BRN,1],[R(40,22,3,42,1.5),K,0],[R(57,22,3,42,1.5),K,0],[R(34,62,32,7,3.5),RED,1]],
 car:[['M12 64V52l12-3 9-14h32l10 14 13 4v11a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4Z',RED,1],['M37 39h11v10H31Z',LBL,0],['M53 39h10l7 10H53Z',LBL,0],[C(30,68,9),K,1],[C(70,68,9),K,1],[C(30,68,3.5),GRY,0],[C(70,68,3.5),GRY,0]],
 bath:[[C(30,40,8),LBL,0],[C(44,36,10),LBL,0],[C(60,38,9),LBL,0],[C(74,40,7),LBL,0],['M16 46V26a8 8 0 0 1 16 0v4h-5v-4a3 3 0 0 0-6 0V46Z','#9AA3AE',1],['M10 46H90V54C90 70 78 80 62 80H38C22 80 10 70 10 54Z','#F4F7FA',1],[R(22,78,7,10,3),K,0],[R(71,78,7,10,3),K,0]],
 shower:[[R(34,12,32,6,3),'#9AA3AE',1],[R(60,12,6,36,3),'#9AA3AE',1],[R(36,14,5,9,2),'#9AA3AE',0],['M24 32a14 11 0 0 1 28 0Z','#9AA3AE',1],[R(26,40,4,11,2),BLU,0],[R(36,42,4,11,2),BLU,0],[R(46,40,4,11,2),BLU,0],[R(30,58,4,11,2),BLU,0],[R(40,60,4,11,2),BLU,0],[R(50,58,4,11,2),BLU,0],[R(35,76,4,11,2),BLU,0],[R(45,76,4,11,2),BLU,0]],
 toilet:[[R(56,12,26,32,5),'#F4F7FA',1],['M40 72h20l4 16H36Z','#F4F7FA',1],['M20 48H80C80 63 68 73 54 73H46C32 73 20 63 20 48Z','#F4F7FA',1],[R(16,42,68,8,4),'#C9D3DE',1]],
 diaper:[['M14 30H86V42C86 66 70 84 50 84S14 66 14 42Z','#F4F7FA',1],[R(14,26,72,12,6),LBL,1],[R(8,32,12,9,3),YEL,1],[R(80,32,12,9,3),YEL,1],['M50 66c-6-4-10-7-10-11c0-3 2-5 5-5c2 0 4 1 5 3c1-2 3-3 5-3c3 0 5 2 5 5c0 4-4 7-10 11Z',PNK,0]],
 bed:[[R(10,28,10,56,3),BRN,1],[R(10,54,80,20,4),BLU,1],[R(22,42,22,13,6.5),W,1],[R(40,44,50,18,6),PUR,1],[R(84,72,6,12,2),BRN,0]],
 mochi:[[E(50,80,40,7),'#E8E1D6',0],['M12 76C12 52 26 40 40 40C54 40 66 52 66 76Z',PNK,1],['M40 80C40 58 52 48 64 48C76 48 88 58 88 80Z','#A8D58A',1],[E(30,52,4,2.5),W,0],[E(58,60,4,2.5),W,0]],
 stickers:[
  [C(38,40,19),W,0,W,10],[C(22,22,7),W,0,W,10],[C(54,22,7),W,0,W,10],
  [C(22,22,7),K,0],[C(54,22,7),K,0],[C(38,40,19),W,0,'#D9D9D9',1.5],[E(31,38,5,6.5),K,0],[E(45,38,5,6.5),K,0],[E(38,48,3.5,2.5),K,0],
  ['M44 72C54 60 76 58 92 68C78 78 56 80 44 72Z',W,0,W,9],['M46 72L36 62L38 72L36 82Z',W,0,W,9],['M64 62L70 50L76 62Z',W,0,W,9],
  ['M46 72L36 62L38 72L36 82Z','#7FA7C9',1],['M64 62L70 50L76 62Z','#7FA7C9',1],['M44 72C54 60 76 58 92 68C78 78 56 80 44 72Z','#7FA7C9',1],['M52 74C62 78 76 77 86 71C74 76 62 76 52 74Z',W,0],[C(82,66,1.8),K,0],
  [C(26,76,13),W,0,W,10],[E(15,70,5,9),W,0,W,10],[E(37,70,5,9),W,0,W,10],
  [C(26,76,13),BEAR,1],[E(15,70,5,9),BRN,1],[E(37,70,5,9),BRN,1],[E(26,81,6,4.5),CRM,0],[C(26,79,2),K,0],[C(22,73,1.6),K,0],[C(30,73,1.6),K,0]],
 stuffies:[[C(30,26,10),BEAR,1],[C(70,26,10),BEAR,1],[C(30,26,4.5),CRM,0],[C(70,26,4.5),CRM,0],[E(50,76,24,18),BEAR,1],[E(50,78,12,10),CRM,0],[C(50,44,23),BEAR,1],[E(50,52,10,7.5),CRM,0],[C(41,40,3.2),K,0],[C(59,40,3.2),K,0],[E(50,49,3.8,2.8),K,0]],
 waffles:[[R(14,14,72,72,16),TAN,1]].concat([0,1,2].flatMap(i=>[0,1,2].map(j=>[R(25+i*18,25+j*18,14,14,3.5),'#C9963F',0]))).concat([[R(41,40,18,14,4),'#FFE680',1]]),
 isee:[['M10 50Q50 14 90 50Q50 86 10 50Z',W,1],[C(50,50,16),BLU,0],[C(50,50,7),K,0],[C(55,45,3),W,0]],
 ihear:[['M56 12C38 12 26 26 26 42c0 12 6 18 10 24s4 12 4 16c0 6 5 10 11 10c8 0 12-6 12-12c0-4 2-7 5-11c6-7 12-14 12-27C80 24 70 12 56 12Z',SK,1],[E(56,40,10,12),'#E3A982',0]],
 ifeel:[['M50 84C30 70 14 56 14 38c0-12 9-22 21-22c7 0 12 4 15 9c3-5 8-9 15-9c12 0 21 10 21 22c0 18-16 32-36 46Z',RED,1]],
 eat:[[C(50,54,30),'#F4F7FA',1],[C(50,54,18),'#E3E8EE',0],[R(10,18,6,66,3),'#9AA3AE',1],[E(87,30,7,11),'#9AA3AE',1],[R(84,38,6,46,3),'#9AA3AE',1]],
 drink:[['M58 30L66 8l5 2-7 20Z',RED,1],['M28 28h44l-5 58H33Z',BLU,1],[R(24,22,52,10,4),'#4C93C9',1]],
 milk:[['M36 22L40 10H60L64 22Z','#E3E8EE',1],['M28 36L36 22H64L72 36V88H28Z',W,1],[R(34,50,32,24,4),BLU,0]],
 play:[[C(36,62,22),RED,1],[R(52,20,32,32,5),YEL,1]],
 go:[['M12 40h40V20l36 30-36 30V60H12Z',GRN,1]],
 stop:[['M35 14h30l21 21v30L65 86H35L14 65V35Z',RED,1],[R(28,45,44,10,3),W,0]],
 open:[[R(22,48,56,38,3),TAN,1],['M22 48L8 32L52 20L78 48Z','#F0C987',1]],
 like:[[R(18,48,14,36,4),BLU,1],['M38 50V26a8 8 0 0 1 16 0v24Z',SK,1],[R(30,46,42,38,10),SK,1]],
 big:[[C(56,50,34),BLU,1],[C(14,86,6),BLU,0]],
 little:[[C(44,44,30),'#E3E8EE',0],[C(72,72,13),BLU,1]],
 red:[[C(50,54,32),'#E5534B',1,'rgba(0,0,0,0.18)',2],[C(80,20,8),'#E5534B',1,'rgba(0,0,0,0.18)',2],[E(38,40,8,5),'rgba(255,255,255,0.45)',0]],
 orange:[[C(50,54,32),'#F59A3E',1,'rgba(0,0,0,0.18)',2],[C(80,20,8),'#F59A3E',1,'rgba(0,0,0,0.18)',2],[E(38,40,8,5),'rgba(255,255,255,0.45)',0]],
 yellow:[[C(50,54,32),'#F6D04D',1,'rgba(0,0,0,0.18)',2],[C(80,20,8),'#F6D04D',1,'rgba(0,0,0,0.18)',2],[E(38,40,8,5),'rgba(255,255,255,0.45)',0]],
 green:[[C(50,54,32),'#5DAE5B',1,'rgba(0,0,0,0.18)',2],[C(80,20,8),'#5DAE5B',1,'rgba(0,0,0,0.18)',2],[E(38,40,8,5),'rgba(255,255,255,0.45)',0]],
 blue:[[C(50,54,32),'#4F8FD9',1,'rgba(0,0,0,0.18)',2],[C(80,20,8),'#4F8FD9',1,'rgba(0,0,0,0.18)',2],[E(38,40,8,5),'rgba(255,255,255,0.45)',0]],
 purple:[[C(50,54,32),'#8E5CC7',1,'rgba(0,0,0,0.18)',2],[C(80,20,8),'#8E5CC7',1,'rgba(0,0,0,0.18)',2],[E(38,40,8,5),'rgba(255,255,255,0.45)',0]],
 pink:[[C(50,54,32),'#F28DB5',1,'rgba(0,0,0,0.18)',2],[C(80,20,8),'#F28DB5',1,'rgba(0,0,0,0.18)',2],[E(38,40,8,5),'rgba(255,255,255,0.45)',0]],
 brown:[[C(50,54,32),'#8B5A34',1,'rgba(0,0,0,0.18)',2],[C(80,20,8),'#8B5A34',1,'rgba(0,0,0,0.18)',2],[E(38,40,8,5),'rgba(255,255,255,0.45)',0]],
 abc:[[R(6,30,28,40,6),RED,1],['M13 62L20 38L27 62Z',W,0],[R(36,30,28,40,6),BLU,1],[R(42,38,4,24,2),W,0],[C(52,54,7)+C(52,54,3),W,0],[R(66,30,28,40,6),GRN,1],[R(78,38,5,24,2),W,0],['M83 38L74 44V48L78 45Z',W,0]],
 add:[['M44 20h12v24h24v12H56v24H44V56H20V44h24Z','#A39A8F',0]],
 blank:[[R(20,20,60,60,12),'#DDD8D0',0]]
};
const NAMES={iwant:'I want',isee:'I see',ihear:'I hear',ifeel:'I feel',more:'more',help:'help',stop:'stop',go:'go',eat:'eat',drink:'drink',play:'play',open:'open',like:'like',big:'big',little:'little',alldone:'all done',yes:'yes',no:'no',apple:'apple',nuggets:'nuggets',meatballs:'meatballs',orangefruit:'orange',raisins:'raisins',crackers:'crackers',cereal:'cereal',toast:'toast',pb:'peanut butter',jelly:'jelly',peas:'peas',corn:'corn',juice:'juice',water:'water',milk:'milk',puzzle:'puzzle',tablet:'iPad',tv:'cartoons',ball:'ball',blocks:'blocks',bubbles:'bubbles',book:'book',drum:'music',happy:'happy',sad:'sad',mad:'mad',tired:'tired',hurt:'hurt',scared:'scared',home:'home',outside:'outside',park:'park',car:'car',shower:'shower',toilet:'toilet',diaper:'diaper',bed:'bed',mochi:'mochi',stickers:'stickers',stuffies:'stuffies',waffles:'waffles',wow:'wow',toycars:'toy cars',minipets:'mini pets',lego:'lego',figures:'figures',red:'red',orange:'orange',yellow:'yellow',green:'green',blue:'blue',purple:'purple',pink:'pink',school:'school',brown:'brown'};

const OM=new Set(["alldone", "apple", "ball", "bed", "blocks", "blue", "book", "brown", "bubbles", "car", "cereal", "corn", "crackers", "drink", "drum", "eat", "figures", "go", "green", "happy", "help", "home", "hurt", "ifeel", "ihear", "isee", "iwant", "jelly", "juice", "lego", "like", "mad", "meatballs", "milk", "minipets", "mochi", "more", "no", "nuggets", "open", "orange", "orangefruit", "outside", "park", "pb", "peas", "pink", "play", "purple", "puzzle", "raisins", "red", "sad", "scared", "school", "shower", "stop", "stuffies", "tablet", "tired", "toast", "toilet", "toycars", "tv", "waffles", "water", "wow", "yellow", "yes",
 // Peck panel
 "dog", "cat", "rabbit", "hamster", "mouse", "parrot", "turtle", "cow", "horse", "pig", "sheep", "goat", "chicken", "duck", "bear", "fox", "wolf", "deer", "squirrel", "raccoon", "owl", "lion", "tiger", "elephant", "giraffe", "zebra", "hippo", "monkey", "fish", "shark", "whale", "dolphin", "octopus", "crab", "seal", "bee", "butterfly", "ladybug", "ant", "spider", "snail", "caterpillar", "frog", "snake", "crocodile", "penguin", "panda", "koala", "kangaroo", "chipfarm", "chipwoods", "chipocean", "abc123", "saybubble", "peckbird"]);
const KEEP={go:1,big:1,little:1,alldone:1,yes:1,no:1,raisins:1,crackers:1,nuggets:1,meatballs:1,cereal:1,toast:1,pb:1,jelly:1,tablet:1,tv:1,blocks:1,diaper:1,mochi:1,stickers:1};
const useOM=(id)=>OM.has(id)&&!KEEP[id];
// One symbol. OpenMoji SVG files for most words; my own drawings (with black outlines) for the KEEP list.
export default function Icon(props){
  const id=props.icon||'blank';
  const size=parseInt(props.size,10)||96;
  const ink=props.ink==='none'?null:(props.ink||'#000000');
  // No symbol chosen yet: a dim dashed placeholder.
  if(id==='missing'){
    return html`<div style=${'width:'+size+'px;height:'+size+'px;opacity:.38'}><svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style="display:block"><rect x="12" y="12" width="76" height="76" rx="16" style="fill:none;stroke:currentColor;stroke-width:4;stroke-dasharray:9 7"/><path d="M30 68l14-16 10 11 8-8 10 13Z" style="fill:currentColor"/><circle cx="62" cy="36" r="6" style="fill:currentColor"/></svg></div>`;
  }
  // A symbol a grown-up uploaded (SVG or PNG), kept on this iPad.
  if(/^u\d+$/.test(id)){
    const src=(store.get('syms',{})||{})[id];
    if(src)return html`<img src=${src} alt="" width=${size} height=${size} draggable="false" style="display:block;pointer-events:none;object-fit:contain"/>`;
  }
  // Any OpenMoji symbol picked in Add a Card (shown from the web until the card is saved), or a card Claude made.
  if(id.indexOf('om:')===0)return html`<img src=${'https://cdn.jsdelivr.net/npm/openmoji@15.1.0/color/svg/'+id.slice(3)+'.svg'} alt="" width=${size} height=${size} draggable="false" style="display:block;pointer-events:none"/>`;
  if(id.indexOf('c:')===0)return html`<img src=${'cards/'+id.slice(2)+'.svg'} alt="" width=${size} height=${size} draggable="false" style="display:block;pointer-events:none"/>`;
  if(!props.own&&useOM(id)){
    return html`<img src=${'symbols/'+id+'.svg'} alt="" width=${size} height=${size} draggable="false" style="display:block;pointer-events:none"/>`;
  }
  const sh=LIB[id]||LIB.blank;
  return html`<div style=${'width:'+size+'px;height:'+size+'px'}><svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style="display:block;overflow:visible">${sh.map((p)=>p[3]
    ? html`<path d=${p[0]} style=${'fill:'+p[1]+';stroke:'+p[3]+';stroke-width:'+p[4]+'px;stroke-linejoin:round'}/>`
    : html`<path d=${p[0]} style=${'fill:'+p[1]+';stroke:'+((ink&&p[2])?ink:'none')+';stroke-width:'+(ink?3:0)+'px;stroke-linejoin:round;fill-rule:evenodd'}/>`)}</svg></div>`;
}
