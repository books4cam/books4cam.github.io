(() => {
  const stage = document.getElementById('portedStage');
  const title = document.getElementById('portedTitle');
  const status = document.getElementById('portedStatus');
  let game = '';
  let state = null;
  let timer = 0;
  const colors = ['🍒', '🍋', '🍇', '🍊', '🫐', '🍏'];
  const $ = (selector, root = stage) => root.querySelector(selector);
  const rand = n => Math.floor(Math.random() * n);
  const setStatus = text => { status.textContent = text; };
  const grid = (rows, cols, cell, className = 'pg-grid') => `<div class="${className}" style="--cols:${cols}">${Array.from({ length: rows * cols }, (_, i) => cell(i)).join('')}</div>`;
  const buttonCell = (label, index, extra = '') => `<button type="button" class="pg-cell ${extra}" data-cell="${index}">${label}</button>`;

  function draw() {
    if (!state || !stage) return;
    if (game === 'candy') drawCandy();
    else if (game === 'pacman') drawPacman();
    else if (game === 'chess') drawChess();
    else if (game === 'solitaire') drawSolitaire();
    else if (game === 'mines') drawMines();
    else if (game === 'checkers') drawCheckers();
    else if (game === 'battleship') drawBattleship();
    else if (game === 'poker') drawPoker();
    else if (game === 'invaders') drawInvaders();
    else if (game === 'tetris') drawTetris();
    else if (game === 'pong') drawPong();
    else if (game === '2048') draw2048();
  }

  function start(name) {
    stop();
    game = name;
    const names = { candy:'Candy Crush', pacman:'Pac-Man', chess:'Chess', solitaire:'Solitaire', mines:'Minesweeper', checkers:'Checkers', battleship:'Battleship', poker:'Poker', invaders:'Space Invaders', tetris:'Tetris', pong:'Ping Pong', '2048':'2048' };
    title.textContent = names[name] || 'Game';
    stage.innerHTML = '<div class="pg-toolbar"><button type="button" data-action="restart">New game</button><span id="pgInfo"></span></div><div id="pgBoard"></div><div class="pg-mobile" id="pgMobile"></div>';
    if (name === 'candy') initCandy();
    if (name === 'pacman') initPacman();
    if (name === 'chess') initChess();
    if (name === 'solitaire') initSolitaire();
    if (name === 'mines') initMines();
    if (name === 'checkers') initCheckers();
    if (name === 'battleship') initBattleship();
    if (name === 'poker') initPoker();
    if (name === 'invaders') initInvaders();
    if (name === 'tetris') initTetris();
    if (name === 'pong') initPong();
    if (name === '2048') init2048();
    draw();
  }

  function stop() { clearInterval(timer); timer = 0; state = null; }
  function restart() { if (game) start(game); }
  stage.addEventListener('click', event => {
    if (event.target.closest('[data-action="restart"]')) { restart(); return; }
    const cell = event.target.closest('[data-cell]');
    if (cell && state) handleCell(Number(cell.dataset.cell), cell, event);
    const keyButton = event.target.closest('[data-key]');
    if (keyButton) handleKey(keyButton.dataset.key);
    if (event.target.closest('[data-stock]')) drawStock();
  });
  stage.addEventListener('contextmenu', event => {
    const cell = event.target.closest('[data-cell]');
    if (game === 'mines' && cell) { event.preventDefault(); toggleFlag(Number(cell.dataset.cell)); }
  });
  window.addEventListener('keydown', event => {
    if (!game || !document.getElementById('portedGame')?.classList.contains('hidden')) return;
    const key = event.key.toLowerCase();
    if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(key) && ['pacman','tetris','pong','2048','invaders'].includes(game)) event.preventDefault();
    handleKey(key);
  });
  function handleCell(index) {
    if (game === 'candy') candyClick(index);
    else if (game === 'pacman') return;
    else if (game === 'chess') chessClick(index);
    else if (game === 'solitaire') solitaireClick(index);
    else if (game === 'mines') revealMine(index);
    else if (game === 'checkers') checkersClick(index);
    else if (game === 'battleship') fireAt(index);
    else if (game === 'poker') pokerClick(index);
  }

  // Candy Crush-style match-three
  function initCandy() { state = { board:Array.from({length:64},()=>rand(6)), selected:null, score:0 }; setStatus('Swap adjacent candies to match three.'); }
  function drawCandy() { $('#pgInfo').textContent = `Score: ${state.score}`; $('#pgBoard').innerHTML = grid(8,8,i=>buttonCell(colors[state.board[i]],i,'candy-cell')); }
  function candyClick(i) {
    if (state.selected === null) { state.selected=i; draw(); return; }
    const a=state.selected, adjacent=Math.abs(a-i)===8 || (Math.floor(a/8)===Math.floor(i/8)&&Math.abs(a-i)===1);
    if (adjacent) {
      [state.board[a],state.board[i]]=[state.board[i],state.board[a]];
      let matched=new Set();
      for(let p=0;p<64;p++) {
        const x=p%8,y=Math.floor(p/8),v=state.board[p];
        if(x<6&&v===state.board[p+1]&&v===state.board[p+2]){matched.add(p);matched.add(p+1);matched.add(p+2);}
        if(y<6&&v===state.board[p+8]&&v===state.board[p+16]){matched.add(p);matched.add(p+8);matched.add(p+16);}
      }
      if(matched.size){ matched.forEach(p=>state.board[p]=null); state.score+=matched.size*10; for(let c=0;c<8;c++){let vals=[];for(let r=7;r>=0;r--)if(state.board[r*8+c]!==null)vals.push(state.board[r*8+c]);while(vals.length<8)vals.push(rand(6));for(let r=7;r>=0;r--)state.board[r*8+c]=vals[7-r];} setStatus(`Nice match! +${matched.size*10} points.`); }
      else [state.board[a],state.board[i]]=[state.board[i],state.board[a]];
    }
    state.selected=null; draw();
  }

  // Pac-Man inspired pellet maze
  const mazeRows=['###########','#.........#','#.###.#...#','#...#.#.#.#','###.#...#.#','#...###...#','#.#.....#.#','#.#.###.#.#','#...#.....#','#.........#','###########'];
  function initPacman(){ state={map:mazeRows.map(r=>r.split('')),x:1,y:1,ghost:{x:9,y:9},score:0,over:false,steps:0}; state.map[1][1]=' '; setStatus('Use arrow keys or the touch arrows to collect every dot.'); }
  function drawPacman(){const s=state;$('#pgInfo').textContent=`Pellets: ${s.score}`;$('#pgBoard').innerHTML=grid(11,11,i=>{let r=Math.floor(i/11),c=i%11,v=s.map[r][c];let icon=(r===s.y&&c===s.x)?'😋':(r===s.ghost.y&&c===s.ghost.x)?'👻':v==='#'?'':'·';return buttonCell(icon,i,(v==='#'?'wall':'maze-cell'));});$('#pgMobile').innerHTML='<button data-key="arrowup">▲</button><button data-key="arrowleft">◀</button><button data-key="arrowdown">▼</button><button data-key="arrowright">▶</button>';}
  function pacMove(key){if(state.over)return;const d={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]}[key];if(!d)return;const x=state.x+d[0],y=state.y+d[1];if(state.map[y]?.[x]&&state.map[y][x]!=='#'){state.x=x;state.y=y;if(state.map[y][x]==='.'){state.score++;state.map[y][x]=' ';}state.steps++;if(state.steps%3===0){const dirs=[[1,0],[-1,0],[0,1],[0,-1]].sort(()=>Math.random()-.5);for(const [dx,dy] of dirs){if(state.map[state.ghost.y+dy]?.[state.ghost.x+dx]&&state.map[state.ghost.y+dy][state.ghost.x+dx]!=='#'){state.ghost.x+=dx;state.ghost.y+=dy;break;}}}if(state.x===state.ghost.x&&state.y===state.ghost.y){state.over=true;setStatus('Caught by the ghost! Start a new game to try again.');}else if(state.map.every(r=>r.every(c=>c!=='.'))){state.over=true;setStatus('Maze cleared!');}}draw();}

  // Chess: standard setup and piece movement, without check/checkmate enforcement.
  const chessBack=['♜','♞','♝','♛','♚','♝','♞','♜'];
  function initChess(){const b=Array(64).fill('');for(let c=0;c<8;c++){b[c]=chessBack[c].toLowerCase();b[8+c]='p';b[48+c]='P';b[56+c]=chessBack[c];}state={b,turn:'w',selected:null};setStatus('White moves first. Select a piece, then its destination.');}
  function chessSide(p){return p&&p===p.toUpperCase()?'w':p?'b':'';}
  function drawChess(){$('#pgInfo').textContent=state.turn==='w'?'White to move':'Black to move';$('#pgBoard').innerHTML=grid(8,8,i=>buttonCell(state.b[i],i,(Math.floor(i/8)+i%8)%2?'dark':'light'));}
  function chessClick(i){const p=state.b[i];if(state.selected===null){if(p&&chessSide(p)===state.turn)state.selected=i;}else{const from=state.selected,pc=state.b[from];if(i!==from&&chessSide(p)!==state.turn&&basicChessMove(pc,from,i)){state.b[i]=pc;state.b[from]='';if(pc==='P'&&i<8)state.b[i]='Q';if(pc==='p'&&i>55)state.b[i]='q';state.turn=state.turn==='w'?'b':'w';}state.selected=null;}draw();}
  function basicChessMove(p,a,b){const ar=a>>3,ac=a%8,br=b>>3,bc=b%8,dr=br-ar,dc=bc-ac,kind=p.toLowerCase();if(kind==='p'){const dir=p==='P'?-1:1;if(dc===0&&state.b[b]==='')return dr===dir||(ar===(p==='P'?6:1)&&dr===2*dir&&state.b[a+8*dir]==='');return Math.abs(dc)===1&&dr===dir&&state.b[b]!=='';}if(kind==='n')return Math.abs(dr)*Math.abs(dc)===2;if(kind==='k')return Math.max(Math.abs(dr),Math.abs(dc))===1;const straight=dr===0||dc===0,diag=Math.abs(dr)===Math.abs(dc);if((kind==='r'&&!straight)||(kind==='b'&&!diag)||(kind==='q'&&!straight&&!diag))return false;const sr=Math.sign(dr),sc=Math.sign(dc);let r=ar+sr,c=ac+sc;while(r!==br||c!==bc){if(state.b[r*8+c])return false;r+=sr;c+=sc;}return true;}

  // Solitaire: draw from stock and build descending alternating-color tableau stacks.
  const suits=['♠','♥','♦','♣'];
  function initSolitaire(){const deck=[];for(let s=0;s<4;s++)for(let r=1;r<=13;r++)deck.push({s,r,up:false});deck.sort(()=>Math.random()-.5);const cols=Array.from({length:7},()=>[]);let n=0;for(let c=0;c<7;c++)for(let j=0;j<=c;j++){let card=deck[n++];card.up=j===c;cols[c].push(card);}state={cols,stock:deck.slice(n),waste:[],selected:null,moves:0};setStatus('Draw cards, then build descending alternating-color columns.');}
  const rankName=r=>r===1?'A':r===11?'J':r===12?'Q':r===13?'K':r;
  function drawSolitaire(){const cols=state.cols;$('#pgInfo').textContent=`Stock ${state.stock.length} · Moves ${state.moves}`;let out='<div class="sol-top"><button data-stock>Draw stock</button><span class="sol-waste">'+(state.waste.length?rankName(state.waste.at(-1).r)+suits[state.waste.at(-1).s]:'Waste')+'</span></div><div class="sol-cols">';cols.forEach((col,c)=>{out+=`<button class="sol-col" data-cell="${c}">`+(col.length?col.map((card,j)=>`<span class="sol-card ${card.up?'up':''} ${state.selected&&state.selected.c===c&&state.selected.i===j?'chosen':''}" data-card="${c},${j}">${card.up?rankName(card.r)+suits[card.s]:'▧'}</span>`).join(''):'Empty')+'</button>';});$('#pgBoard').innerHTML=out+'</div>';}
  function drawStock(){if(game!=='solitaire')return;if(state.stock.length){const c=state.stock.pop();c.up=true;state.waste.push(c);}else if(state.waste.length)state.stock=state.waste.splice(0).reverse().map(c=>({...c,up:false}));state.moves++;draw();}
  function solitaireClick(i,el){const cardEl=el.closest('[data-card]');if(cardEl){const [c,j]=cardEl.dataset.card.split(',').map(Number);if(!state.selected){if(state.cols[c][j].up)state.selected={c,i:j};}else{const src=state.selected, card=state.cols[src.c][src.i], dest=state.cols[c], top=dest.at(-1);if(c!==src.c&&((!top&&card.r===13)||(top&&top.up&&((top.s%2)!==(card.s%2))&&top.r===card.r+1))){const moved=state.cols[src.c].splice(src.i);dest.push(...moved);if(state.cols[src.c].length)state.cols[src.c].at(-1).up=true;state.moves++;}state.selected=null;}}else if(state.selected){const dest=state.cols[i],card=state.cols[state.selected.c][state.selected.i];if(!dest.length&&card.r===13){dest.push(...state.cols[state.selected.c].splice(state.selected.i));state.moves++;}state.selected=null;}draw();}

  // Minesweeper
  function initMines(){const bombs=new Set();while(bombs.size<10)bombs.add(rand(64));state={bombs,revealed:new Set(),flags:new Set(),over:false};setStatus('Reveal every safe square. Right-click or use Flag mode on touch.');$('#pgMobile').innerHTML='<button data-key="flag">🚩 Flag mode</button>';}
  function drawMines(){$('#pgInfo').textContent=`Flags: ${state.flags.size}/10`;$('#pgBoard').innerHTML=grid(8,8,i=>{let n=0,r=i>>3,c=i%8;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if(state.bombs.has((r+dr)*8+c+dc)&&r+dr>=0&&r+dr<8&&c+dc>=0&&c+dc<8)n++;let label=state.flags.has(i)?'🚩':state.revealed.has(i)?(state.bombs.has(i)?'💣':n||''):'';return buttonCell(label,i,state.revealed.has(i)?'revealed':'mine-cell');});}
  function toggleFlag(i){if(state.over||state.revealed.has(i))return;if(state.flags.has(i))state.flags.delete(i);else state.flags.add(i);draw();}
  function revealMine(i){if(state.flagMode){toggleFlag(i);return;}if(state.over||state.flags.has(i)||state.revealed.has(i))return;if(state.bombs.has(i)){state.over=true;state.bombs.forEach(x=>state.revealed.add(x));setStatus('Boom! Start a new game to play again.');}else{state.revealed.add(i);if(state.revealed.size===54){state.over=true;setStatus('Board cleared!');}}draw();}
  function minesContext(i){toggleFlag(i);}

  // Checkers with a lightweight opponent
  function initCheckers(){const b=Array(64).fill(0);for(let r=0;r<3;r++)for(let c=0;c<8;c++)if((r+c)%2)b[r*8+c]=-1;for(let r=5;r<8;r++)for(let c=0;c<8;c++)if((r+c)%2)b[r*8+c]=1;state={b,selected:null,turn:1};setStatus('Red moves first. Capture by jumping an adjacent piece.');}
  function drawCheckers(){$('#pgInfo').textContent=state.turn===1?'Red to move':'Black to move';$('#pgBoard').innerHTML=grid(8,8,i=>buttonCell(state.b[i]===1?'🔴':state.b[i]===-1?'⚫':'',i,(Math.floor(i/8)+i%8)%2?'dark':'light'));}
  function checkersClick(i){if(state.turn!==1)return;const v=state.b[i];if(state.selected===null){if(v===1)state.selected=i;}else{const a=state.selected,ar=a>>3,ac=a%8,br=i>>3,bc=i%8,dr=br-ar,dc=bc-ac;if(v===0&&Math.abs(dc)===Math.abs(dr)&&Math.abs(dc)<=2&&dr<0){if(Math.abs(dr)===1)state.b[i]=state.b[a],state.b[a]=0;else if(state.b[((ar+br)>>1)*8+((ac+bc)>>1)]===-1){state.b[i]=state.b[a];state.b[a]=0;state.b[((ar+br)>>1)*8+((ac+bc)>>1)]=0;}else{state.selected=null;draw();return;}if(br===0)state.b[i]=2;state.selected=null;state.turn=-1;setTimeout(checkersAi,300);}else state.selected=v===1?i:null;}draw();}
  function checkersAi(){if(game!=='checkers'||state.turn!==-1)return;const opts=[];for(let a=0;a<64;a++)if(state.b[a]===-1){const r=a>>3,c=a%8;for(const dc of [-1,1]){let nr=r+1,nc=c+dc;if(nr<8&&nc>=0&&nc<8&&state.b[nr*8+nc]===0)opts.push([a,nr*8+nc,null]);nr=r+2;nc=c+2*dc;if(nr<8&&nc>=0&&nc<8&&state.b[nr*8+nc]===0&&state.b[(r+1)*8+c+dc]===1)opts.push([a,nr*8+nc,(r+1)*8+c+dc]);}}if(opts.length){const [a,b,cap]=opts[rand(opts.length)];state.b[b]=state.b[a];state.b[a]=0;if(cap!==null)state.b[cap]=0;if((b>>3)===7)state.b[b]=-2;}state.turn=1;draw();}

  // Battleship
  function initBattleship(){const ships=new Set();[4,3,3,2].forEach(len=>{let done=false;while(!done){const horizontal=Math.random()<.5,r=rand(8),c=rand(8),cells=Array.from({length:len},(_,j)=>(r+(horizontal?0:j))*8+c+(horizontal?j:0));if(cells.every(x=>x<64&&Math.floor(x/8)<8&&!ships.has(x))){cells.forEach(x=>ships.add(x));done=true;}}});state={ships,shots:new Set(),hits:0,over:false};setStatus('Fire at the hidden fleet. Sink all 12 ship tiles.');}
  function drawBattleship(){$('#pgInfo').textContent=`Hits: ${state.hits}/12`;$('#pgBoard').innerHTML=grid(8,8,i=>buttonCell(state.shots.has(i)?(state.ships.has(i)?'✹':'·'):'',i,state.shots.has(i)?(state.ships.has(i)?'hit':'miss'):'sea-cell'));}
  function fireAt(i){if(state.over||state.shots.has(i))return;state.shots.add(i);if(state.ships.has(i)){state.hits++;if(state.hits===12){state.over=true;setStatus('Fleet sunk — you win!');}else setStatus('Direct hit!');}else setStatus('Splash — missed.');draw();}

  // Five-card draw
  function initPoker(){state={cards:[],selected:new Set(),phase:'deal'};newPokerHand();}
  function newPokerHand(){const deck=[];for(const s of suits)for(let r=1;r<=13;r++)deck.push({s,r});deck.sort(()=>Math.random()-.5);state.cards=deck.slice(0,5);state.selected.clear();state.phase='draw';setStatus('Select up to three cards, then Draw.');}
  function pokerRank(){const vals=state.cards.map(c=>c.r===1?14:c.r).sort((a,b)=>a-b), counts={};vals.forEach(v=>counts[v]=(counts[v]||0)+1);const same=Object.values(counts).sort((a,b)=>b-a),flush=state.cards.every(c=>c.s===state.cards[0].s),straight=vals.every((v,i)=>i===0||v===vals[i-1]+1)||(vals.join(',')==='2,3,4,5,14');if(straight&&flush)return 'Straight flush';if(same[0]===4)return 'Four of a kind';if(same[0]===3&&same[1]===2)return 'Full house';if(flush)return 'Flush';if(straight)return 'Straight';if(same[0]===3)return 'Three of a kind';if(same[0]===2&&same[1]===2)return 'Two pair';if(same[0]===2)return 'Pair';return 'High card';}
  function drawPoker(){$('#pgInfo').textContent=state.phase==='showdown'?pokerRank():'Choose discards';$('#pgBoard').innerHTML='<div class="poker-hand">'+state.cards.map((c,i)=>`<button class="playing-card ${state.selected.has(i)?'chosen':''}" data-cell="${i}">${c.r===1?'A':c.r===11?'J':c.r===12?'Q':c.r===13?'K':c.r}${suits[c.s]}</button>`).join('')+'</div><button id="pokerDraw">'+(state.phase==='showdown'?'Deal again':'Draw')+'</button>';$('#pokerDraw').onclick=()=>{if(state.phase==='showdown')newPokerHand();else{if(state.selected.size>3)return;const d=[];for(const s of suits)for(let r=1;r<=13;r++)d.push({s,r});d.sort(()=>Math.random()-.5);let n=0;state.cards=state.cards.map((c,i)=>state.selected.has(i)?d[n++]:c);state.selected.clear();state.phase='showdown';setStatus('Your hand: '+pokerRank()+'.');draw();}};}
  function pokerClick(i){if(state.phase!=='draw')return;if(state.selected.has(i))state.selected.delete(i);else if(state.selected.size<3)state.selected.add(i);draw();}

  // Space Invaders
  function initInvaders(){state={ship:210,bullets:[],aliens:Array.from({length:18},(_,i)=>({x:25+(i%6)*62,y:40+Math.floor(i/6)*34,alive:true})),score:0,dir:1,over:false};setStatus('Move with arrows / A-D and fire with Space or the Fire button.');$('#pgMobile').innerHTML='<button data-key="arrowleft">◀</button><button data-key="fire">Fire</button><button data-key="arrowright">▶</button>';timer=setInterval(tickInvaders,45);}
  function drawInvaders(){const b=$('#pgBoard');b.innerHTML='<canvas class="pg-canvas" id="pgCanvas" width="420" height="420"></canvas>';const c=$('#pgCanvas').getContext('2d');c.fillStyle='#080d24';c.fillRect(0,0,420,420);c.fillStyle='#6ef';state.aliens.forEach(a=>{if(a.alive)c.fillRect(a.x,a.y,26,18);});c.fillStyle='#5f5';c.fillRect(state.ship,380,38,17);c.fillStyle='#fff';state.bullets.forEach(y=>c.fillRect(state.ship+17,y,4,9));c.fillText('Score '+state.score,12,410);}
  function tickInvaders(){if(game!=='invaders'||state.over)return;state.aliens.forEach(a=>{if(a.alive){a.x+=state.dir*1.3;if(a.x<3||a.x>390)state.dir*=-1;}});state.bullets=state.bullets.map(y=>y-7).filter(y=>y>0);state.bullets.forEach(y=>state.aliens.forEach(a=>{if(a.alive&&y<a.y+18&&y>a.y&&state.ship+17>a.x&&state.ship+17<a.x+26){a.alive=false;state.score+=10;}}));if(state.aliens.every(a=>!a.alive)){state.over=true;setStatus('Wave cleared!');}drawInvaders();}

  // Tetris
  const shapes=[[[0,0],[1,0],[0,1],[1,1]],[[0,0],[-1,0],[1,0],[0,-1]],[[0,0],[1,0],[-1,0],[1,-1]],[[0,0],[-1,0],[1,0],[-1,-1]],[[0,0],[1,0],[0,-1],[-1,-1]]];
  function initTetris(){state={board:Array.from({length:20},()=>Array(10).fill(0)),piece:shapes[rand(shapes.length)],x:4,y:1,score:0,over:false};timer=setInterval(tickTetris,550);setStatus('Arrow keys move, Up rotates, Down drops faster.');$('#pgMobile').innerHTML='<button data-key="arrowleft">◀</button><button data-key="arrowdown">▼</button><button data-key="arrowright">▶</button><button data-key="arrowup">↻</button>';}
  function drawTetris(){const b=state.board.map(r=>r.slice());state.piece.forEach(([x,y])=>{const xx=state.x+x,yy=state.y+y;if(yy>=0&&yy<20&&xx>=0&&xx<10)b[yy][xx]=1;});$('#pgInfo').textContent=`Lines: ${state.score}`;$('#pgBoard').innerHTML=grid(20,10,i=>buttonCell(b[Math.floor(i/10)][i%10]?'🟦':'',i,b[Math.floor(i/10)][i%10]?'block':''));}
  function tetrisValid(x,y,p=state.piece){return p.every(([dx,dy])=>{const xx=x+dx,yy=y+dy;return xx>=0&&xx<10&&yy<20&&(yy<0||!state.board[yy][xx]);});}
  function lockTetris(){state.piece.forEach(([x,y])=>{const xx=state.x+x,yy=state.y+y;if(yy>=0)state.board[yy][xx]=1;});state.board=state.board.filter(row=>row.some(v=>!v));const cleared=20-state.board.length;state.score+=cleared;while(state.board.length<20)state.board.unshift(Array(10).fill(0));state.piece=shapes[rand(shapes.length)];state.x=4;state.y=1;if(!tetrisValid(state.x,state.y)){state.over=true;clearInterval(timer);setStatus('Game over — start a new game.');}}
  function tickTetris(){if(game!=='tetris'||state.over)return;if(tetrisValid(state.x,state.y+1))state.y++;else lockTetris();drawTetris();}

  // Pong vs a simple computer paddle
  function initPong(){state={x:210,y:210,vx:3,vy:2,left:170,right:170,score:0};setStatus('Move with W/S or the on-screen paddle controls.');$('#pgMobile').innerHTML='<button data-key="up">▲</button><button data-key="down">▼</button>';timer=setInterval(tickPong,24);}
  function drawPong(){const b=$('#pgBoard');b.innerHTML='<canvas class="pg-canvas" id="pgCanvas" width="420" height="300"></canvas>';const c=$('#pgCanvas').getContext('2d');c.fillStyle='#080b17';c.fillRect(0,0,420,300);c.fillStyle='#fff';c.fillRect(10,state.left,9,65);c.fillRect(401,state.right,9,65);c.beginPath();c.arc(state.x,state.y,8,0,7);c.fill();c.fillText('Player '+state.score,18,20);}
  function tickPong(){if(game!=='pong')return;state.x+=state.vx;state.y+=state.vy;if(state.y<8||state.y>292)state.vy*=-1;if(state.x<22&&state.y>state.left&&state.y<state.left+65)state.vx=Math.abs(state.vx);if(state.x>398&&state.y>state.right&&state.y<state.right+65)state.vx=-Math.abs(state.vx);state.right+=Math.sign(state.y-(state.right+32))*2;state.right=Math.max(0,Math.min(235,state.right));if(state.x<0){state.score++;state.x=210;state.y=150+rand(50);state.vx=3;}if(state.x>420){state.x=210;state.y=150;state.vx=-3;}drawPong();}

  // 2048
  function init2048(){state={b:Array(16).fill(0),score:0};add2048();add2048();setStatus('Use arrows or the buttons to combine matching tiles.');$('#pgMobile').innerHTML='<button data-key="arrowup">▲</button><button data-key="arrowleft">◀</button><button data-key="arrowdown">▼</button><button data-key="arrowright">▶</button>';}
  function add2048(){const empty=state.b.map((v,i)=>v?null:i).filter(v=>v!==null);if(empty.length)state.b[empty[rand(empty.length)]]=Math.random()<.9?2:4;}
  function draw2048(){$('#pgInfo').textContent=`Score: ${state.score}`;$('#pgBoard').innerHTML=grid(4,4,i=>buttonCell(state.b[i]||'',i,'tile-'+(state.b[i]||0)));}
  function move2048(key){const b=state.b.slice(),vertical=key==='arrowup'||key==='arrowdown',reverse=key==='arrowright'||key==='arrowdown';for(let line=0;line<4;line++){let ids=Array.from({length:4},(_,i)=>vertical?i*4+line:line*4+i);if(reverse)ids.reverse();let vals=ids.map(i=>b[i]).filter(Boolean);for(let i=0;i<vals.length-1;i++)if(vals[i]===vals[i+1]){vals[i]*=2;state.score+=vals[i];vals.splice(i+1,1);}while(vals.length<4)vals.push(0);ids.forEach((id,i)=>b[id]=vals[i]);}if(b.some((v,i)=>v!==state.b[i])){state.b=b;add2048();draw();}}

  function handleKey(key){if(!state)return;if(game==='pacman')pacMove(key);else if(game==='tetris'){if(key==='arrowleft'&&tetrisValid(state.x-1,state.y))state.x--;if(key==='arrowright'&&tetrisValid(state.x+1,state.y))state.x++;if(key==='arrowdown')tickTetris();if(key==='arrowup'){const rotated=state.piece.map(([x,y])=>[-y,x]);if(tetrisValid(state.x,state.y,rotated))state.piece=rotated;}draw();}else if(game==='2048'&&key.startsWith('arrow'))move2048(key);else if(game==='pong'){if(key==='arrowup'||key==='w'||key==='up')state.left=Math.max(0,state.left-20);if(key==='arrowdown'||key==='s'||key==='down')state.left=Math.min(235,state.left+20);draw();}else if(game==='invaders'){if(key==='arrowleft'||key==='a')state.ship=Math.max(5,state.ship-18);if(key==='arrowright'||key==='d')state.ship=Math.min(377,state.ship+18);if(key===' '||key==='fire')state.bullets.push(380);draw();}else if(game==='mines'&&key==='flag'){state.flagMode=!state.flagMode;setStatus(state.flagMode?'Flag mode on — tap a square to flag it.':'Flag mode off.');}}

  window.startPortedGame = start;
  window.stopPortedGame = stop;
})();
