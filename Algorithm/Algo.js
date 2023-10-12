const N = 200;
const certain_limit = 3;

//as javascript dont have a priority queue equivalent
class PriorityQueue {
  constructor() {
    this.queue = [];
  }

  push(element) {
    this.queue.push(element);
    this.queue.sort((a, b) => a[0] - b[0]);
  }

  pop() {
    return this.queue.shift();
  }
  top() {
    return this.queue[0];
  }

  isEmpty() {
    return this.queue.length === 0;
  }
}

const findE = (source, destination, g, dist, par, N) => {
  dist[source] = 0;
  par[source] = source;
  let q = new PriorityQueue();
  q.push([0, [source, source]]);
  while (!q.isEmpty()) {
    let it = q.top();
    q.pop();
    const node = it[1][0];
    const distt = it[0];
    const pari = it[1][0];
    for (let child of g[node]) {
      const child_node = child[0];
      const wt = child[1];
      if (wt + distt < dist[child_node]) {
        par[child_node] = pari;
        dist[child_node] = distt + wt;
        q.push([dist[child_node], [child_node, par[child_node]]]);
      }
    }
  }

  let ans = new Set();
  const posi = destination;
  while (par[posi] != posi) {
    ans.add(posi);
    posi = par[posi];
  }
  return ans;
};

const dij = (source, destination, g, dist, N) => {
  dist[source] = 0;
  let q = new PriorityQueue();
  q.push([0, source]);
  while (!q.isEmpty()) {
    let it = q.top();
    q.pop();
    const node = it[1];
    const distt = it[0];
    for (let child of g[node]) {
      const child_node = child[0];
      const wt = child[1];
      if (wt + distt < dist[child_node]) {
        dist[child_node] = distt + wt;
        q.push([dist[child_node], child_node]);
      }
    }
  }
  return dist[destination];
};

//BT in line 119
const solve = (src, dest, g, curr, runn, pend, loc, N) => {
  let q = new PriorityQueue();
  for (let i = 0; i < runn.length; i++) {
    q.push(runn[i]);
  }
  const ans = 1e8;
  const aa = -1;
  const dis0 = Array(N).fill(Infinity);
  const aoo = dij(src, dest, g, dis0, N);
  while (!q.isEmpty()) {
    let it = q.top();
    q.pop();

    if (pend[it].length == 0 && curr[it].length == 0) {
      const dist = Array(N).fill(Infinity);
      const tempp = dij(loc[it], src, g, dist, N);
      if (ans > tempp) {
        ans = tempp;
        aa = it;
      }
    } else if (pend[it].length + curr[it].length >= 6) {
      continue;
    } else {
      if (curr[it].length > 0) {
        let t = curr[it];
        let pp = t.top();

        const u_des = pp[1];
        //wait for path checking
        let s1 = new Set();
        const dist9 = Array(N).fill(Infinity);
        const par1 = Array(N);
        for (let i = 0; i < N; i++) {
          par1[i] = i;
        }
        s1 = findE(loc[it], src, g, dist9, par1, N);
        const dis2 = Array(N).fill(Infinity);
        const dd2 = dij(loc[it], src, g, dis2, N);
        //BT here there is no thing as s1.end() in js. Compare with line 100 of c++ code
        if (s1.has(u_des)) {
          if (ans > dd2) {
            ans = dd2;
            aa = it;
          }
        }

      } else if (curr[it].length == 0) {
        let t = pend[it];
        let pp = t.front();
        const pend_sr = pp.first;
        const pend_des = pp.second;
        //somethings are commented in original code
        const dis6 = Array(N).fill(Infinity);
        const dd1 = dij(loc[it], pend_sr, g, dis6, N);
        const dis7 = Array(N).fill(Infinity);
        const dd2 = dij(loc[it], src, g, dis7, N);
        const dis8 = Array(N).fill(Infinity);
        const dd3 = dij(src, pend_sr, g, dis8, N);
        if (dd2 + dd3 - dd1 > certain_limit) continue;
        else {
          if (dd2 + aoo < ans) {
            ans = dd2 + aoo;
            aa = it;
          }
        }
      }
    }
  }
  let it = pend[aa];
  it.push([src, dest]);
  return aa;
};

//instead of cin, we take them as params in function
const main = (src, dest, x, y, z, runn, loc) => {
  let g = Array.from({ length: N }, () => []);
  g[0].push([1, 1]);
  for (let i = 1; i < 39; i++) {
    if (i == 10) {
      g[i].push([i + 1, 1]);
      continue;
    }
    if (i == 32) {
      g[i].push([31, 1]);
      continue;
    }
    if (i == 31) {
      g[i].push([i + 1, 1]);
      g[i].push([i + 2, 1]);
      continue;
    }
    if (i == 33) {
      g[33].push([31, 1]);
      g[33].push([34, 1]);
      continue;
    }
    if (i == 38) {
      g[38].push([37, 1]);
      g[38].push([22, 1]);
      continue;
    }

    g[i].push([i - 1, 1]);
    g[i].push([i + 1, 1]);
  }
  g[36].push([22, 1]);
  g[22].push([38, 1]);
  g[22].push([36, 1]);

  let curr = Array(3);
  //   let runn = Array(5);
  let pend = Array(3);
  // let loc = Array(3);

  for (let i = 0; i < 3; i++) {
    let dq = new PriorityQueue();
    for (let j = 0; j < x[i]; j++) {
      dq.push([y[j], z[j]]);
    }
    curr.push(dq);
  }

  const ans = solve(src, dest, g, curr, runn, pend, loc);

  return ans;
};

export {main};
