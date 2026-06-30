require("dotenv").config();
const express = require("express");
const PathRoute = express.Router();
const speakeasy = require("speakeasy");
const currentRides = require("../schema/CurrentRides");
const History = require("../schema/History");
const Driver = require("../schema/DriverSchema");
const TaxiLocation = require("../schema/TaxiLocation");
const pendingRides = require("../schema/PendingRides");
const User = require("../schema/UserSchema");

const DEFAULT_AVG_SPEED_KMPH = 25;
const BASE_FARE = 40;
const PER_KM_RATE = 14;
const MIN_FARE = 50;

const isValidCoordinate = (value) => {
  const coordinate = Number(value);
  return Number.isFinite(coordinate);
};

const normalizeLocation = (location) => {
  if (!location || typeof location !== "object") return null;

  const lat = Number(location.lat);
  const lng = Number(location.lng ?? location.long);

  if (!isValidCoordinate(lat) || !isValidCoordinate(lng)) {
    return null;
  }

  return {
    address: String(location.address || location.name || "").trim(),
    lat,
    lng,
  };
};

const getDistanceInKm = (start, end) => {
  const toRadians = (degree) => degree * (Math.PI / 180);
  const earthRadiusKm = 6371;
  const dLat = toRadians(end.lat - start.lat);
  const dLng = toRadians(end.lng - start.lng);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(start.lat)) *
      Math.cos(toRadians(end.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const calculateFare = (distanceKm) => {
  return Math.max(MIN_FARE, Math.ceil(BASE_FARE + distanceKm * PER_KM_RATE));
};

const formatLocationLabel = (location, fallback) => {
  return (
    location.address ||
    `${fallback} (${location.lat.toFixed(5)}, ${location.lng.toFixed(5)})`
  );
};

const createGeneralPendingRide = async ({
  pickup,
  dropoff,
  userId,
  peeps,
  otp,
}) => {
  const runningDrivers = (
    await TaxiLocation.find({
      running: true,
      lat: { $ne: null },
      long: { $ne: null },
    }).populate("ERickId")
  ).filter(
    (driverLocation) =>
      Number.isFinite(Number(driverLocation.lat)) &&
      Number.isFinite(Number(driverLocation.long)) &&
      driverLocation.ERickId
  );

  if (!runningDrivers.length) {
    return null;
  }

  const rankedDrivers = runningDrivers
    .map((driverLocation) => {
      const driverPoint = {
        lat: Number(driverLocation.lat),
        lng: Number(driverLocation.long),
      };

      return {
        driverLocation,
        pickupDistanceKm: getDistanceInKm(driverPoint, pickup),
      };
    })
    .sort((a, b) => a.pickupDistanceKm - b.pickupDistanceKm);

  const nearestDriver = rankedDrivers[0];
  const tripDistanceKm = getDistanceInKm(pickup, dropoff);
  const estimatedRoadDistanceKm = Math.max(tripDistanceKm * 1.25, 0.5);
  const arrivalMinutes = Math.max(
    2,
    Math.ceil((nearestDriver.pickupDistanceKm / DEFAULT_AVG_SPEED_KMPH) * 60)
  );

  const ride = await pendingRides.create({
    userId,
    driver_details: nearestDriver.driverLocation.ERickId?._id,
    from: formatLocationLabel(pickup, "Pickup"),
    to: formatLocationLabel(dropoff, "Drop-off"),
    pickupLocation: pickup,
    dropoffLocation: dropoff,
    peeps: peeps || 1,
    distance: Number(estimatedRoadDistanceKm.toFixed(2)),
    charge: calculateFare(estimatedRoadDistanceKm),
    arrival: arrivalMinutes,
    otp,
    shortest_path: [],
    date: new Date(),
  });

  return pendingRides.findById(ride._id).populate("driver_details").lean();
};

//pending rides
PathRoute.get("/pending", async (req, res) => {
  try {
    let pend = await pendingRides.find().populate("driver_details");
    if (pend) {
      return res.json(pend);
    } else {
      return res.send({ response: "no pending rides exits" });
    }
  } catch (error) {
    console.log(error);
  }
});
//create pending
PathRoute.post("/pending", async (req, res) => {
  try {
    const { from, to, userId, peeps, PhoneNumber, pickup, dropoff } =
      await req.body;
    const secret = speakeasy.generateSecret({ length: 20 });
    const code = speakeasy.totp({
      secret: secret.base32,
      encoding: "base32",
    });
    //algo
    if (PhoneNumber) { 
      const reqPhone = await User.findOne({ phone: PhoneNumber });
      if(!reqPhone){
        return res
        .status(400)
        .send({ response: "Phone Number not registered to any account" });
      }
    }

    const normalizedPickup = normalizeLocation(pickup);
    const normalizedDropoff = normalizeLocation(dropoff);

    if (normalizedPickup || normalizedDropoff) {
      if (!normalizedPickup || !normalizedDropoff) {
        return res
          .status(400)
          .send({ response: "Valid pickup and dropoff coordinates required" });
      }

      if (!userId) {
        return res.status(400).send({ response: "userId is required" });
      }

      const ride = await createGeneralPendingRide({
        pickup: normalizedPickup,
        dropoff: normalizedDropoff,
        userId,
        peeps,
        otp: code,
      });

      if (!ride) {
        return res.status(300).send("no taxi available now");
      }

      return res.send(ride);
    }

    class PriorityQueue {
      constructor() {
        this.elements = [];
      }

      enqueue(element) {
        this.elements.push(element);
        this.elements.sort((a, b) => a[0] - b[0]);
      }

      dequeue() {
        return this.elements.shift();
      }

      isEmpty() {
        return this.elements.length === 0;
      }

      peek() {
        return !this.isEmpty() ? this.elements[0] : undefined;
      }

      size() {
        return this.elements.length;
      }
    }

    const N = 100;
    let certain_limit = 200;
    const inf = 1e18;
    // var threshold = 0.618;
    let number = -1;
    let ans1 = [];
    // let ans = {
    // value: 1e5,
    // };
    let arrive = 0;

    const toRadians = (degree) => {
      let one_deg = Math.PI / 180;
      return one_deg * degree;
    };

    const distance = (lat1, long1, lat2, long2) => {
      lat1 = toRadians(lat1);
      long1 = toRadians(long1);
      lat2 = toRadians(lat2);
      long2 = toRadians(long2);
      let dlong = long2 - long1;
      let dlat = lat2 - lat1;
      let ans =
        Math.pow(Math.sin(dlat / 2), 2) +
        Math.cos(lat1) * Math.cos(lat2) * Math.pow(Math.sin(dlong / 2), 2);
      ans = 2 * Math.asin(Math.sqrt(ans));
      let R = 6371;
      ans = ans * R;
      return ans * 1000;
    };

    function findE(source, destination, g, n) {
      let pq = new PriorityQueue();
      let dist = new Array(n + 1).fill(1e9);
      let parent = new Array(n + 1);
      for (let i = 1; i <= n; i++) parent[i] = i;
      dist[source] = 0;
      pq.enqueue([0, source]);
      while (!pq.isEmpty()) {
        let it = pq.peek();
        pq.dequeue();
        let node = it[1];
        let dis = it[0];
        for (let i = 0; i < g[node].length; i++) {
          let adjNode = g[node][i][0];
          let edW = g[node][i][1];
          if (dis + edW < dist[adjNode]) {
            dist[adjNode] = dis + edW;
            pq.enqueue([dis + edW, adjNode]);
            parent[adjNode] = node;
          }
        }
      }
      let path = new Set();
      if (dist[destination] == 1e9) return path;
      let node = destination;
      while (parent[node] != node) {
        path.add(node);
        node = parent[node];
      }
      path.add(source);
      let pathArray = Array.from(path);
      pathArray.reverse();
      let rpath = new Set(pathArray);
      // let rit = path.values();
      // for (let i = 0; i < path.size; i++) {
      //   rpath.add(rit.next().value);
      // }
      // console.log(rpath);
      return rpath;
    }

    function dij(source, destination, g, n) {
      let pq = new PriorityQueue();
      let distTo = new Array(n + 1).fill(Number.MAX_VALUE);
      distTo[source] = 0;
      pq.enqueue([0, source]);
      while (!pq.isEmpty()) {
        let dist = pq.peek()[0];
        let prev = pq.peek()[1];
        pq.dequeue();
        for (let i = 0; i < g[prev]?.length; i++) {
          let next = g[prev][i][0];
          let nextDist = g[prev][i][1];
          if (distTo[next] > distTo[prev] + nextDist) {
            distTo[next] = distTo[prev] + nextDist;
            pq.enqueue([distTo[next], next]);
          }
        }
      }
      return distTo[destination];
    }

    // function solve(src, dest, g, curr, runn, pend, loc, vis) {
    //   let q = [];
    //   for (let i = 0; i < runn?.length; i++) {
    //     q.push(runn[i]);
    //   }
    //   // var ans =1e5;
    //   while (q?.length > 0) {
    //     let it = q[0];
    //     q.shift();
    //     if (vis[it] == 1) {
    //       continue;
    //     } else if (vis[it] == 0) {
    //       vis[it] = 1;
    //       if (pend[it]?.length == 0 && curr[it]?.length == 0) {
    //         let tempp = dij(loc[it], src, g, N);
    //         // if (ans.value > tempp) {
    //         //   ans.value = tempp;
    //         //   ab.value = it;
    //         // }
    //         var p = [tempp, it];
    //         console.log("p: ", p);
    //         ans1.push(p);
    //       } else if (pend[it]?.length + curr[it]?.length >= 6) {
    //         continue;
    //       } else {
    //         if (curr[it]?.length > 0 && curr[it]?.length < 4) {
    //           let t = curr[it];
    //           let pp = t[0];
    //           let u_des = pp[1];
    //           let s1 = findE(loc[it], src, g, N);
    //           let dd2 = dij(loc[it], src, g, N);
    //           if (s1.has(u_des)) {
    //             // if (ans.value > dd2) {
    //             //   ans.value = dd2;
    //             //   ab.value = it;
    //             // }

    //             var p1 = [dd2, it];
    //             console.log("p1", p1);
    //             ans1.push(p1);
    //           } else if (!s1.has(u_des)) {
    //             let s2 = findE(loc[it], u_des, g, N);
    //             if (s2.has(src)) {
    //               // if (ans.value > dd2) {
    //               //   ans.value = dd2;
    //               //   ab.value = it;
    //               // }
    //               var p2 = [dd2, it];
    //               console.log("p2", p2);
    //               ans1.push(p2);
    //             } else {
    //               let dd1 = dij(loc[it], u_des, g, N);
    //               let dd3 = dij(src, u_des, g, N);
    //               if (dd2 + dd3 - dd1 > certain_limit) {
    //                 continue;
    //               } else {
    //                 // if (dd2 < ans.value || dd1 + dd3 < ans.value) {
    //                 //   ans.value = dd2;
    //                 //   ab.value = it;
    //                 // }
    //                 var p3 = [dd1 + dd3, it];
    //                 console.log("p3", p3);
    //                 ans1.push(p3);
    //               }
    //             }
    //           }
    //         } else if (curr[it].length == 0) {
    //           let t = pend[it];
    //           let pp = t[0];
    //           t.shift();
    //           let u_src = pp[0];
    //           let u_dess = pp[1];
    //           let s1 = findE(loc[it], u_src, g, N);
    //           let tempp = dij(loc[it], src, g, N);
    //           if (s1.has(src)) {
    //             // if (ans.value > tempp) {
    //             //   ans.value = tempp;
    //             //   ab.value = it;
    //             // }
    //             //dikkat
    //             var p4 = [tempp, it];
    //             ans1.push(p4);
    //           } else if (!s1.has(src)) {
    //             let primary = dij(loc[it], u_src, g, N);
    //             loc[it] = u_src;
    //             let u_des = u_dess;
    //             let s1 = findE(loc[it], src, g, N);
    //             let dd2 = dij(loc[it], src, g, N);
    //             if (s1.has(u_des)) {
    //               // if (ans.value > dd2 + primary) {
    //               //   ans.value = dd2 + primary;
    //               //   ab.value = it;
    //               // }
    //               var p5 = [primary + dd2, it];
    //               console.log("p5", p5);
    //               ans1.push(p5);
    //             } else if (!s1.has(u_des)) {
    //               let s2 = findE(loc[it], u_des, g, N);
    //               if (s2.has(src)) {
    //                 // if (ans.value > dd2 + primary) {
    //                 //   ans.value = dd2 + primary;
    //                 //   ab.value = it;
    //                 // }
    //                 var p6 = [primary + dd2, it];
    //                 console.log("p6", p6);
    //                 ans1.push(p6);
    //               } else {
    //                 let dd1 = dij(loc[it], u_des, g, N);
    //                 let dd3 = dij(src, u_des, g, N);
    //                 if (dd2 + dd3 - dd1 > certain_limit) {
    //                   //dikkat
    //                   console.log("continue");
    //                   continue;
    //                 } else {
    //                   // if (
    //                   //   dd2 + primary < ans.value ||
    //                   //   dd1 + dd3 + primary < ans.value
    //                   // ) {
    //                   //   ans.value = dd2 + primary;

    //                   //   ab.value = it;
    //                   // }
    //                   var p7 = [dd2 + primary, it];
    //                   console.log("p7", p7);
    //                   ans1.push(p7);
    //                 }
    //               }
    //             }
    //           }
    //         }
    //       }
    //     }
    //   }
    //   // if (number != -1) {
    //   //   let it = pend[number];
    //   //   it.push([src, dest]);
    //   // }
    // }
    function findCommonNodes(path1, path2) {
      return path1.filter((node) => path2.includes(node));
    }

    // Step 2: Check direction
    function checkDirection(p1, p2) {
      path1 = Array.from(p1);
      path2 = Array.from(p2);

      let commonNodes = findCommonNodes(path1, path2);

      // If there are less than 2 common nodes, we can't determine direction
      if (commonNodes.length < 2) {
        // return "Not enough common nodes to determine direction.";
        return false;
      }

      // Get the first and last common nodes
      let firstCommon = commonNodes[0];
      let secondCommon = commonNodes[1];

      // Find their indices in both paths
      let index1_first = path1.indexOf(firstCommon);
      let index1_second = path1.indexOf(secondCommon);

      let index2_first = path2.indexOf(firstCommon);
      let index2_second = path2.indexOf(secondCommon);

      // Step 3: Compare the direction
      if (
        (index1_first < index1_second && index2_first < index2_second) ||
        (index1_first > index1_second && index2_first > index2_second)
      ) {
        // return "Same direction";
        return true;
      } else {
        // return "Opposite direction";
        return false;
      }
    }

    // p1 = path src -> dest
    // p2

    // function dropTime(p1, p2){
    //     if (checkDirection(p1, p2)){

    //     }
    //     else{
    //         return false;
    //     }
    // }

    function hasFrequencyGreaterThanFour(arr) {
      const frequencyMap = new Map();

      for (let element of arr) {
        frequencyMap.set(element, (frequencyMap.get(element) || 0) + 1);

        // If any frequency becomes greater than 4, return true immediately
        if (frequencyMap.get(element) > 4) {
          return true;
        }
      }
    }

    function checkseatavailability(
      src,
      dest,
      g,
      curr,
      pend,
      loc,
      it,
      num_people
    ) {
      let s = findE(src, dest, g, N);
      let sd_arr = Array.from(s);

      let s_arr = sd_arr;

      for (i = 1; i < num_people; i++) {
        s_arr = s_arr.concat(sd_arr);
      }

      for (i = 0; i < pend[it]?.length; i++) {
        let ss1 = findE(pend[it][i][0], pend[it][i][1], g, N);
        let ss1_arr = Array.from(ss1);
        if (src == pend[it][i][1]) {
          ss1_arr.pop();
        } else if (dest == pend[it][i][0]) {
          ss1_arr.shift();
        }
        s_arr = s_arr.concat(ss1_arr);
      }

      for (j = 0; j < curr[it]?.length; j++) {
        let ss2 = findE(loc[it], curr[it][j][1], g, N);
        let ss2_arr = Array.from(ss2);

        if (src == curr[it][j][1]) {
          ss2_arr.pop();
        } else if (dest == loc[it]) {
          ss2_arr.shift();
        }
        s_arr = s_arr.concat(ss2_arr);
      }

      return !hasFrequencyGreaterThanFour(s_arr);
    }

    function find_without_p(src, dest, g, curr, pend, loc, it) {
      let u_des = -1;
      let dist_udes = -1;
      for (let j = 0; j < curr[it]?.length; j++) {
        let erikk = curr[it];
        let jth_person = erikk[j];
        let dest_jth_person = jth_person[1];
        let dist_jth_person = dij(loc[it], dest_jth_person, g, N);
        if (dist_jth_person > dist_udes) {
          dist_udes = dist_jth_person;
          u_des = dest_jth_person;
        }
      }

      let dist_src_dest = dij(src, dest, g, N);
      let dist_src_udes = dij(src, u_des, g, N);

      let s = findE(src, dest, g, N);

      // let s1 = findE(loc[it], src, g, N);
      let s2 = findE(loc[it], u_des, g, N);
      let dist_src = dij(loc[it], src, g, N);

      let dist_dest = dij(loc[it], dest, g, N);
      let dist_udes_dest = dij(u_des, dest, g, N);

      function if_dest_has_to_be_dropped_on_the_way() {
        if (s2.has(dest)) {
          let a = dist_src_dest;
          return a;
        }

        let l1 = dist_dest + dist_udes_dest - dist_udes;

        if (l1 < certain_limit) {
          let b = dist_src_dest;
          return b;
        } else {
          let c = dist_src_udes + dist_udes_dest;
          return c;
        }
      }

      // if (s1.has(u_des)) {
      //     if (checkDirection(s, s1)){
      //         var p1 = [dist_udes + dist_src_udes + if_dest_has_to_be_dropped_on_the_way(), it];
      //         ans1.push(p1);
      //     }

      //     // continue;
      // }
      if (s2.has(src)) {
        if (checkDirection(s, s2)) {
          var p2 = [
            dist_src + if_dest_has_to_be_dropped_on_the_way(),
            it,
            dist_src,
          ];
          ans1.push(p2);
        } else {
          var p2 = [dist_src + (dist_src_udes + dist_udes_dest), it, dist_src];
          ans1.push(p2);
        }

        // continue;
      } else {
        // let l1 = dist_udes + dist_src_udes - dist_src;
        let l2 = dist_src + dist_src_udes - dist_udes;

        if (l2 < certain_limit) {
          if (checkDirection(s, s2)) {
            var p3 = [
              dist_src + if_dest_has_to_be_dropped_on_the_way(),
              it,
              dist_src,
            ];
            ans1.push(p3);
          } else {
            var p3 = [
              dist_src + (dist_src_udes + dist_udes_dest),
              it,
              dist_src,
            ];
            ans1.push(p3);
          }

          // continue;
        } else {
          var p4 = [
            dist_udes + dist_src_udes + dist_src_dest,
            it,
            dist_udes + dist_src_udes,
          ];
          ans1.push(p4);
          // continue;
        }
      }
    }

    function find_with_p(src, dest, g, curr, pend, loc, it) {
      let fl = -1;
      let dist_fl = 1e7;
      for (let i = 0; i < curr[it]?.length; i++) {
        let erikk = curr[it];
        let ith_person = erikk[i];
        let dest_ith_person = ith_person[1];
        let dist_ith_person = dij(loc[it], dest_ith_person, g, N);
        if (dist_ith_person < dist_fl) {
          dist_fl = dist_ith_person;
          fl = dest_ith_person;
        }
      }
      for (let i = 0; i < pend[it]?.length; i++) {
        let erikk = pend[it];
        let ith_person = erikk[i];
        let src_ith_person = ith_person[0];
        let dist_ith_person = dij(loc[it], src_ith_person, g, N);
        if (dist_ith_person < dist_fl) {
          dist_fl = dist_ith_person;
          fl = src_ith_person;
        }
      }

      let ll = -1;
      let dist_ll = -1;
      for (let j = 0; j < curr[it]?.length; j++) {
        let erikk = curr[it];
        let jth_person = erikk[j];
        let dest_jth_person = jth_person[1];
        let dist_jth_person = dij(loc[it], dest_jth_person, g, N);
        if (dist_jth_person > dist_ll) {
          dist_ll = dist_jth_person;
          ll = dest_jth_person;
        }
      }
      for (let j = 0; j < pend[it]?.length; j++) {
        let erikk = pend[it];
        let jth_person = erikk[j];
        let dest_jth_person = jth_person[1];
        let dist_jth_person = dij(loc[it], dest_jth_person, g, N);
        if (dist_jth_person > dist_ll) {
          dist_ll = dist_jth_person;
          ll = dest_jth_person;
        }
      }

      let s = findE(src, dest, g, N);

      let s1 = findE(loc[it], fl, g, N);
      let dist_src = dij(loc[it], src, g, N);

      let s2 = findE(fl, ll, g, N);
      let dist_fl_src = dij(fl, src, g, N);

      // let s3 = findE(fl, src, g, N);
      let dist_fl_ll = dij(fl, ll, g, N);
      let dist_ll_src = dij(ll, src, g, N);

      dist_src_dest = dij(src, dest, g, N);
      dist_dest = dij(loc[it], dest, g, N);
      dist_fl_dest = dij(fl, dest, g, N);
      dist_ll_dest = dij(ll, dest, g, N);

      function if_dest_has_to_be_dropped_on_the_way(src_kaha_pe) {
        if (s1.has(dest)) {
          let a = dist_src_dest;
          return a;
        } else if (s2.has(dest)) {
          if (src_kaha_pe == 1) {
            let b = dist_fl_src + dist_fl_dest;
          } else if (src_kaha_pe == 2) {
            let b = dist_src_dest;
          }
          return b;
        }

        d1 = dist_dest + dist_fl_dest - dist_fl;
        d2 = dist_fl_dest + dist_ll_dest - dist_fl_ll;

        if (d1 < certain_limit) {
          let c = dist_src_dest;
          return c;
        } else if (d2 < certain_limit) {
          if (src_kaha_pe == 1) {
            let d = dist_fl_src + dist_fl_dest;
          } else if (src_kaha_pe == 2) {
            let d = dist_src_dest;
          }
          return d;
        } else {
          if (src_kaha_pe == 1) {
            let f = dist_fl_src + dist_fl_ll + dist_ll_dest;
          } else if (src_kaha_pe == 2) {
            let f = dist_ll_src + dist_ll_dest;
          }
          return f;
        }
      }

      if (s1.has(src)) {
        if (checkDirection(s, s1)) {
          var p1 = [
            dist_src + if_dest_has_to_be_dropped_on_the_way(1),
            it,
            dist_src,
          ];
          ans1.push(p1);
        } else {
          var p1 = [
            dist_src + (dist_fl_src + dist_fl_ll + dist_ll_dest),
            it,
            dist_src,
          ];
          ans1.push(p1);
        }

        // continue;
      } else if (s2.has(src)) {
        if (checkDirection(s, s2)) {
          var p2 = [
            dist_fl + dist_fl_src + if_dest_has_to_be_dropped_on_the_way(2),
            it,
            dist_fl + dist_fl_src,
          ];
          ans1.push(p2);
        } else {
          var p2 = [
            dist_fl + dist_fl_src + (dist_ll_src + dist_ll_dest),
            it,
            dist_fl + dist_fl_src,
          ];
          ans1.push(p2);
        }

        // continue;
      }

      // else if (s3.has(ll)) {
      //     var p3 = [dist_fl + dist_fl_ll + dist_ll_src, it];
      //     ans1.push(p3);
      //     // continue;
      // }
      else {
        let l1 = dist_src + dist_fl_src - dist_fl;
        let l2 = dist_fl_src + dist_ll_src - dist_fl_ll;

        if (l1 < certain_limit) {
          if (checkDirection(s, s1)) {
            var p4 = [
              dist_src + if_dest_has_to_be_dropped_on_the_way(1),
              it,
              dist_src,
            ];
            ans1.push(p4);
          } else {
            var p4 = [
              dist_src + (dist_fl_src + dist_fl_ll + dist_ll_dest),
              it,
              dist_src,
            ];
            ans1.push(p4);
          }

          // continue;
        } else if (l2 < certain_limit) {
          if (checkDirection(s, s2)) {
            var p5 = [
              dist_fl + dist_fl_src + if_dest_has_to_be_dropped_on_the_way(2),
              it,
              dist_fl + dist_fl_src,
            ];
            ans1.push(p5);
          } else {
            var p5 = [
              dist_fl + dist_fl_src + (dist_ll_src + dist_ll_dest),
              it,
              dist_fl + dist_fl_src,
            ];
            ans1.push(p5);
          }

          // continue;
        } else {
          var p6 = [
            dist_fl + dist_fl_ll + dist_ll_src + dist_src_dest,
            it,
            dist_fl + dist_fl_ll + dist_ll_src,
          ];
          ans1.push(p6);
        }
      }
    }

    function solve(src, dest, g, curr, runn, pend, loc, vis, num_people) {
      let q = [];
      for (let i = 0; i < runn?.length; i++) {
        q.push(runn[i]);
      }
      // var ans =1e5;
      while (q?.length > 0) {
        let it = q[0];
        q.shift();
        if (vis[it] == 1) {
          continue;
        } else if (vis[it] == 0) {
          vis[it] = 1;
          if (curr[it]?.length == 0) {
            if (pend[it]?.length == 0) {
              let dist_src = dij(loc[it], src, g, N);
              let dist_src_dest = dij(src, dest, g, N);

              var p = [dist_src + dist_src_dest, it, dist_src];
              ans1.push(p);
            } else if (pend[it]?.length < 4) {
              if (
                checkseatavailability(
                  src,
                  dest,
                  g,
                  curr,
                  pend,
                  loc,
                  it,
                  num_people
                )
              ) {
                find_with_p(src, dest, g, curr, pend, loc, it);
              }
            } else if (pend[it]?.length >= 4) {
              if (
                checkseatavailability(
                  src,
                  dest,
                  g,
                  curr,
                  pend,
                  loc,
                  it,
                  num_people
                )
              ) {
                find_with_p(src, dest, g, curr, pend, loc, it);
              }
            }
          } else if (curr[it]?.length < 4) {
            if (pend[it]?.length == 0) {
              if (
                checkseatavailability(
                  src,
                  dest,
                  g,
                  curr,
                  pend,
                  loc,
                  it,
                  num_people
                )
              ) {
                find_without_p(src, dest, g, curr, pend, loc, it);
              }
            } else if (curr[it]?.length + pend[it]?.length < 4) {
              if (
                checkseatavailability(
                  src,
                  dest,
                  g,
                  curr,
                  pend,
                  loc,
                  it,
                  num_people
                )
              ) {
                find_with_p(src, dest, g, curr, pend, loc, it);
              }
            } else if (curr[it]?.length + pend[it]?.length >= 4) {
              if (
                checkseatavailability(
                  src,
                  dest,
                  g,
                  curr,
                  pend,
                  loc,
                  it,
                  num_people
                )
              ) {
                find_with_p(src, dest, g, curr, pend, loc, it);
              }
            }
          } else if (curr[it]?.length == 4) {
            if (pend[it]?.length == 0) {
              if (
                checkseatavailability(
                  src,
                  dest,
                  g,
                  curr,
                  pend,
                  loc,
                  it,
                  num_people
                )
              ) {
                find_without_p(src, dest, g, curr, pend, loc, it);
              }
            } else if (pend[it]?.length > 0) {
              if (
                checkseatavailability(
                  src,
                  dest,
                  g,
                  curr,
                  pend,
                  loc,
                  it,
                  num_people
                )
              ) {
                find_with_p(src, dest, g, curr, pend, loc, it);
              }
            }
          }
        }
      }

      ans1.sort((a, b) => a[0] - b[0]);
      console.log(ans1);
      number = ans1[0][1];
      arrive = ans1[0][2];
    }

    // function finddest(src, dest, g, curr, pend, loc, n) {
    //   console.log(ans1);
    //   ans1.sort((a, b) => a[0] - b[0]);
    //   console.log(ans1);
    //   let same_dest = false;
    //   let nom = -1;
    //   let pohoch = 0;

    //   for (let it of ans1) {
    //     let num = it[1];
    //     let reach_tm = it[0];
    //     if (curr[num].length !== 0) {
    //       let t = curr[num];
    //       let pp = t[0];
    //       let uu_dest = pp[1];
    //       if (uu_dest === dest) {
    //         same_dest = true;
    //         nom = num;
    //         pohoch = dij(loc[num], src, g, n);
    //       }
    //     } else if (curr[num].length === 0 && pend[num].length !== 0) {
    //       let t = pend[num];
    //       let pp = t[0];
    //       let uu_src = pp[0];
    //       let uu_dest = pp[1];
    //       if (uu_dest === dest) {
    //         same_dest = true;
    //         nom = num;
    //         pohoch = dij(loc[num], uu_src, g, n) + dij(uu_src, uu_dest, g, n);
    //       }
    //     }
    //   }

    //   for (let it of ans1) {
    //     let num = it[1];
    //     let reach_tm = it[0];
    //     if (curr[num].length !== 0) {
    //       let t = curr[num];
    //       let pp = t[0];
    //       let u_des = pp[1];
    //       let nod1 = findE(loc[num], u_des, g, n);
    //       let nod2 = findE(loc[num], dest, g, n);
    //       let counter = 0;
    //       for (let t of nod1) {
    //         if (nod2.has(t)) counter++;
    //       }
    //       if (counter / nod1.size >= threshold) {
    //         number = num;
    //         break;
    //       }
    //     } else {
    //       if (pend[num].length === 0) {
    //         number = num;
    //         break;
    //       } else {
    //         let t = pend[num];
    //         let pp = t[0];
    //         let u_src = pp[0];
    //         let u_dest = pp[1];

    //         let nod2 = findE(loc[num], u_dest, g, n);
    //         let nod3 = findE(loc[num], dest, g, n);
    //         let mini1 = 0;
    //         for (let it of nod2) {
    //           if (nod3.has(it)) mini1++;
    //         }
    //         if (mini1 / nod2.size >= threshold) {
    //           number = num;
    //           break;
    //         }
    //       }
    //     }
    //   }

    //   if (nom !== -1) {
    //     let first = dij(loc[number], src, g, n);
    //     if (Math.abs(pohoch - first) <= 3) {
    //       number = nom;
    //     }
    //   }
    // }

    // function fill_weight(g, lat, log) {
    //   for (let i = 0; i < g.length; i++) {
    //     for (let j = 0; j < g[i].length; j++) {
    //       let node = g[i][j][0];
    //       g[i][j][1] = distance(lat[i], log[i], lat[node], log[node]);
    //     }
    //   }
    // }

    // function bhar(src, g, N, lat, log, viss) {
    //   let q = [];
    //   q.push(src);
    //   while (q.length > 0) {
    //     let it = q[0];
    //     q.shift();
    //     for (let i = 0; i < g[it].length; i++) {
    //       let node = g[it][i][0];
    //       let wt = g[it][i][1];
    //       if (viss[node] == 0) {
    //         wt = Math.floor(distance(lat[it], log[it], lat[node], log[node]));
    //         wt /= 16;
    //         wt *= 60;
    //         g[it][i][1] = wt;
    //         q.push(node);
    //         viss[node] = 1;
    //       }
    //     }
    //   }
    // }
    let g = new Array(N);
    for (let i = 0; i < N; i++) {
      g[i] = [];
    }
    //old
    // g[0].push([1, 1]);
    // g[1].push([0, 1]);
    // g[1].push([2, 1]);
    // g[2].push([1, 1]);
    // g[2].push([3, 1]);
    // g[3].push([2, 1]);
    // g[3].push([4, 1]);
    // g[4].push([3, 1]);
    // g[4].push([5, 1]);
    // g[5].push([4, 1]);
    // g[5].push([6, 1]);
    // g[6].push([5, 1]);
    // g[6].push([7, 1]);
    // g[7].push([6, 1]);
    // g[7].push([8, 1]);
    // g[8].push([7, 1]);
    // g[8].push([12, 1]);
    // g[12].push([8, 1]);
    // g[8].push([11, 1]);
    // g[11].push([8, 1]);
    // g[11].push([13, 1]);
    // g[13].push([11, 1]);
    // g[7].push([10, 1]);
    // g[10].push([7, 1]);
    // g[10].push([13, 1]);
    // g[13].push([10, 1]);
    // g[13].push([14, 1]);
    // g[14].push([13, 1]);
    // g[13].push([15, 1]);
    // g[15].push([13, 1]);
    // g[15].push([16, 1]);
    // g[16].push([15, 1]);
    // g[16].push([17, 1]);
    // g[17].push([16, 1]);
    // g[17].push([18, 1]);
    // g[18].push([17, 1]);
    // g[18].push([19, 1]);
    // g[19].push([18, 1]);
    // g[18].push([21, 1]);
    // g[21].push([18, 1]);
    // g[21].push([20, 1]);
    // g[20].push([21, 1]);
    // g[20].push([22, 1]);
    // g[22].push([20, 1]);
    // g[22].push([23, 1]);
    // g[23].push([22, 1]);
    // g[23].push([25, 1]);
    // g[25].push([23, 1]);
    // g[6].push([77, 1]);
    // g[77].push([6, 1]);
    // g[77].push([65, 1]);
    // g[65].push([77, 1]);
    // g[65].push([66, 1]);
    // g[66].push([65, 1]);
    // g[66].push([67, 1]);
    // g[67].push([66, 1]);
    // g[66].push([64, 1]);
    // g[64].push([66, 1]);
    // g[64].push([63, 1]);
    // g[63].push([64, 1]);
    // g[63].push([60, 1]);
    // g[60].push([63, 1]);
    // g[60].push([58, 1]);
    // g[58].push([60, 1]);
    // g[58].push([59, 1]);
    // g[59].push([58, 1]);
    // g[59].push([62, 1]);
    // g[62].push([59, 1]);
    // g[60].push([57, 1]);
    // g[57].push([60, 1]);
    // g[57].push([56, 1]);
    // g[56].push([57, 1]);
    // g[56].push([52, 1]);
    // g[52].push([56, 1]);
    // g[52].push([50, 1]);
    // g[50].push([52, 1]);
    // g[50].push([51, 1]);
    // g[51].push([50, 1]);
    // g[50].push([37, 1]);
    // g[37].push([50, 1]);
    // g[37].push([36, 1]);
    // g[36].push([37, 1]);
    // g[37].push([38, 1]);
    // g[38].push([37, 1]);
    // g[36].push([38, 1]);
    // g[38].push([36, 1]);
    // g[37].push([33, 1]);
    // g[33].push([37, 1]);
    // g[36].push([33, 1]);
    // g[33].push([36, 1]);
    // g[33].push([32, 1]);
    // g[32].push([33, 1]);
    // g[32].push([39, 1]);
    // g[39].push([32, 1]);
    // g[32].push([31, 1]);
    // g[31].push([32, 1]);
    // g[39].push([31, 1]);
    // g[31].push([39, 1]);
    // g[31].push([46, 1]);
    // g[46].push([31, 1]);
    // g[39].push([46, 1]);
    // g[46].push([39, 1]);
    // g[32].push([46, 1]);
    // g[46].push([32, 1]);
    // g[46].push([44, 1]);
    // g[44].push([46, 1]);
    // g[46].push([45, 1]);
    // g[45].push([46, 1]);
    // g[44].push([45, 1]);
    // g[45].push([47, 1]);
    // g[47].push([45, 1]);
    // g[45].push([49, 1]);
    // g[49].push([45, 1]);
    // g[49].push([20, 1]);
    // g[20].push([49, 1]);
    // g[45].push([20, 1]);
    // g[49].push([28, 1]);
    // g[28].push([49, 1]);
    // g[28].push([27, 1]);
    // g[27].push([28, 1]);
    // g[27].push([26, 1]);
    // g[26].push([27, 1]);
    // g[26].push([24, 1]);
    // g[24].push([26, 1]);
    // g[28].push([29, 1]);
    // g[29].push([28, 1]);
    // g[28].push([31, 1]);
    // g[31].push([28, 1]);
    // g[31].push([29, 1]);
    // g[29].push([31, 1]);
    // g[29].push([30, 1]);
    // g[30].push([29, 1]);
    // g[39].push([54, 1]);
    // g[54].push([39, 1]);
    // g[54].push([38, 1]);
    // g[38].push([54, 1]);
    // g[54].push([40, 1]);
    // g[40].push([54, 1]);
    // g[40].push([55, 1]);
    // g[55].push([40, 1]);
    // g[55].push([44, 1]);
    // g[55].push([44, 1]);
    // g[40].push([41, 1]);
    // g[41].push([40, 1]);
    // g[41].push([75, 1]);
    // g[75].push([41, 1]);
    // g[75].push([74, 1]);
    // g[74].push([75, 1]);
    // g[74].push([73, 1]);
    // g[73].push([74, 1]);
    // g[73].push([71, 1]);
    // g[71].push([73, 1]);
    // g[71].push([68, 1]);
    // g[68].push([71, 1]);
    // g[68].push([69, 1]);
    // g[69].push([68, 1]);
    // g[69].push([77, 1]);
    // g[77].push([69, 1]);
    // g[60].push([77, 1]);
    // g[77].push([60, 1]);
    // g[68].push([76, 1]);
    // g[76].push([68, 1]);
    /////old
    // g[0].push([1, 1]);
    // g[1].push([0, 1]);
    // g[1].push([2, 1]);
    // g[2].push([1, 1]);
    // g[2].push([3, 1]);
    // g[3].push([2, 1]);
    // g[3].push([4, 1]);
    // g[4].push([3, 1]);
    // g[4].push([5, 1]);
    // g[5].push([4, 1]);
    // g[5].push([6, 1]);
    // g[6].push([5, 1]);
    // g[6].push([7, 1]);
    // g[7].push([6, 1]);
    // g[7].push([8, 1]);
    // g[8].push([7, 1]);
    // g[8].push([12, 1]);
    // g[12].push([8, 1]);
    // g[8].push([11, 1]);
    // g[11].push([8, 1]);
    // g[11].push([13, 1]);
    // g[13].push([11, 1]);
    // //dsfiu
    // g[7].push([10, 1]);
    // g[10].push([7, 1]);
    // g[10].push([13, 1]);
    // g[13].push([10, 1]);

    // g[13].push([14, 1]);
    // g[14].push([13, 1]);
    // g[13].push([15, 1]);
    // g[15].push([13, 1]);
    // //dgiu
    // g[15].push([16, 1]);
    // g[16].push([15, 1]);

    // g[16].push([17, 1]);
    // g[17].push([16, 1]);

    // g[17].push([18, 1]);
    // g[18].push([17, 1]);
    // g[18].push([19, 1]);
    // g[19].push([18, 1]);
    // //ksdu
    // g[18].push([21, 1]);
    // g[21].push([18, 1]);

    // g[21].push([20, 1]);
    // g[20].push([21, 1]);

    // g[20].push([22, 1]);
    // g[22].push([20, 1]);
    // g[22].push([23, 1]);
    // g[23].push([22, 1]);
    // g[23].push([25, 1]);
    // g[25].push([23, 1]);
    // //g[11].push([4, 1]);
    // g[6].push([79, 1]);
    // g[79].push([6, 1]);
    // g[79].push([78, 1]);
    // g[78].push([79, 1]);
    // g[78].push([77, 1]);
    // g[77].push([78, 1]);

    // g[77].push([65, 1]);
    // g[65].push([77, 1]);
    // g[65].push([66, 1]);
    // g[66].push([65, 1]);
    // g[66].push([67, 1]);
    // g[67].push([66, 1]);

    // g[66].push([64, 1]);
    // g[64].push([66, 1]);
    // g[64].push([63, 1]);
    // g[63].push([64, 1]);
    // g[63].push([60, 1]);
    // g[60].push([63, 1]);

    // g[60].push([58, 1]);
    // g[58].push([60, 1]);
    // g[58].push([59, 1]);
    // g[59].push([58, 1]);
    // g[59].push([62, 1]);
    // g[62].push([59, 1]);

    // g[60].push([57, 1]);
    // g[57].push([60, 1]);
    // g[57].push([56, 1]);
    // g[56].push([57, 1]);
    // g[56].push([52, 1]);
    // g[52].push([56, 1]);

    // g[52].push([50, 1]);
    // g[50].push([52, 1]);
    // g[50].push([51, 1]);
    // g[51].push([50, 1]);
    // g[50].push([37, 1]);
    // g[37].push([50, 1]);
    // //last complete .......................
    // //skdjfhhu
    // g[37].push([36, 1]);
    // g[36].push([37, 1]);
    // g[37].push([38, 1]);
    // g[38].push([37, 1]);
    // g[36].push([38, 1]);
    // g[38].push([36, 1]);
    // g[37].push([33, 1]);
    // g[33].push([37, 1]);
    // g[36].push([33, 1]);
    // g[33].push([36, 1]);
    // g[33].push([32, 1]);
    // g[32].push([33, 1]);
    // g[32].push([39, 1]);
    // g[39].push([32, 1]);
    // g[32].push([31, 1]);
    // g[31].push([32, 1]);
    // g[39].push([31, 1]);
    // g[31].push([39, 1]);
    // g[31].push([46, 1]);
    // g[46].push([31, 1]);
    // g[39].push([46, 1]);
    // g[46].push([39, 1]);
    // g[32].push([46, 1]);
    // g[46].push([32, 1]);
    // g[46].push([44, 1]);
    // g[44].push([46, 1]);
    // g[46].push([45, 1]);
    // g[45].push([46, 1]);
    // g[44].push([45, 1]);
    // g[45].push([47, 1]);
    // g[47].push([45, 1]);
    // g[45].push([49, 1]);
    // g[49].push([45, 1]);
    // g[49].push([20, 1]);
    // g[20].push([49, 1]);
    // g[45].push([20, 1]);
    // g[49].push([28, 1]);
    // g[28].push([49, 1]);
    // g[28].push([27, 1]);
    // g[27].push([28, 1]);
    // g[27].push([26, 1]);
    // g[26].push([27, 2]);
    // g[26].push([24, 1]);
    // g[24].push([26, 1]);
    // g[28].push([29, 1]);
    // g[29].push([28, 1]);
    // g[28].push([31, 1]);
    // g[31].push([28, 1]);
    // g[31].push([29, 1]);
    // g[29].push([31, 1]);
    // g[29].push([30, 1]);
    // g[30].push([29, 1]);
    // g[39].push([54, 1]);
    // g[54].push([39, 1]);
    // g[54].push([38, 1]);
    // g[38].push([54, 1]);
    // g[54].push([40, 1]);

    // g[40].push([54, 1]);
    // g[40].push([55, 1]);
    // g[55].push([40, 1]);
    // g[55].push([44, 1]);
    // g[55].push([44, 1]);
    // g[40].push([41, 1]);
    // g[41].push([40, 1]);
    // g[41].push([75, 1]);
    // g[75].push([41, 1]);
    // g[75].push([74, 1]);
    // g[74].push([75, 1]);

    // g[74].push([73, 1]);
    // g[73].push([74, 1]);
    // g[73].push([71, 1]);
    // g[71].push([73, 1]);
    // g[71].push([68, 1]);
    // g[68].push([71, 2]);
    // g[68].push([69, 1]);
    // g[69].push([68, 1]);

    // g[60].push([77, 1]);
    // g[77].push([69, 1]);
    // g[69].push([77, 1]);

    // g[68].push([76, 1]);
    // g[76].push([68, 1]);
    // g[40].push([61, 1]);
    // g[61].push([40, 1]);

    //latest
    // g[0].push([1, 1]);
    // g[1].push([0, 1]);

    // g[1].push([2, 1]);
    // g[2].push([1, 1]);

    // g[2].push([3, 1]);
    // g[3].push([2, 1]);

    // g[3].push([4, 1]);
    // g[4].push([3, 1]);

    // g[4].push([5, 1]);
    // g[5].push([4, 1]);

    // g[5].push([6, 1]);
    // g[6].push([5, 1]);

    // g[6].push([7, 1]);
    // g[7].push([6, 1]);

    // g[7].push([8, 1]);
    // g[8].push([7, 1]);

    // g[8].push([12, 1]);
    // g[12].push([8, 1]);

    // g[8].push([11, 1]);
    // g[11].push([8, 1]);

    // g[11].push([13, 1]);
    // g[13].push([11, 1]);

    // g[7].push([10, 1]);
    // g[10].push([7, 1]);

    // g[10].push([13, 1]);
    // g[13].push([10, 1]);

    // g[13].push([14, 1]);
    // g[14].push([13, 1]);

    // g[13].push([15, 1]);
    // g[15].push([13, 1]);

    // g[15].push([16, 1]);
    // g[16].push([15, 1]);

    // g[16].push([17, 1]);
    // g[17].push([16, 1]);

    // g[17].push([18, 1]);
    // g[18].push([17, 1]);

    // g[18].push([19, 1]);
    // g[19].push([18, 1]);

    // g[18].push([21, 1]);
    // g[21].push([18, 1]);

    // g[21].push([20, 1]);
    // g[20].push([21, 1]);

    // g[20].push([22, 1]);
    // g[22].push([20, 1]);

    // g[22].push([24, 1]);
    // g[24].push([22, 1]);

    // g[23].push([25, 1]);
    // g[25].push([23, 1]);

    // g[6].push([79, 1]);
    // g[79].push([6, 1]);

    // g[79].push([78, 1]);
    // g[78].push([79, 1]);

    // g[78].push([77, 1]);
    // g[77].push([78, 1]);

    // g[77].push([65, 1]);
    // g[65].push([77, 1]);

    // g[65].push([66, 1]);
    // g[66].push([65, 1]);

    // g[66].push([67, 1]);
    // g[67].push([66, 1]);

    // g[61].push([64, 1]);
    // g[64].push([61, 1]);

    // g[64].push([63, 1]);
    // g[63].push([64, 1]);

    // g[63].push([60, 1]);
    // g[60].push([63, 1]);

    // g[60].push([57, 1]);
    // g[57].push([60, 1]);

    // g[57].push([59, 1]);
    // g[59].push([57, 1]);

    // g[56].push([52, 1]);
    // g[52].push([56, 1]);

    // g[52].push([50, 1]);
    // g[50].push([52, 1]);

    // g[50].push([51, 1]);
    // g[51].push([50, 1]);

    // g[50].push([37, 1]);
    // g[37].push([50, 1]);

    // g[37].push([36, 1]);
    // g[36].push([37, 1]);

    // g[37].push([38, 1]);
    // g[38].push([37, 1]);

    // g[36].push([38, 1]);
    // g[38].push([36, 1]);

    // g[36].push([34, 1]);
    // g[34].push([36, 1]);

    // g[33].push([32, 1]);
    // g[32].push([33, 1]);

    // g[32].push([39, 1]);
    // g[39].push([32, 1]);

    // g[33].push([31, 1]);
    // g[31].push([33, 1]);

    // g[31].push([46, 1]);
    // g[46].push([31, 1]);

    // g[45].push([47, 1]);
    // g[47].push([45, 1]);

    // g[45].push([49, 1]);
    // g[49].push([45, 1]);

    // g[45].push([20, 1]);
    // g[20].push([45, 1]);

    // g[49].push([28, 1]);
    // g[28].push([49, 1]);

    // g[28].push([27, 1]);
    // g[27].push([28, 1]);

    // g[27].push([26, 1]);
    // g[26].push([27, 1]);

    // g[26].push([24, 1]);
    // g[24].push([26, 1]);

    // g[28].push([29, 1]);
    // g[29].push([28, 1]);

    // g[31].push([29, 1]);
    // g[29].push([31, 1]);

    // g[29].push([30, 1]);
    // g[30].push([29, 1]);

    // g[39].push([54, 1]);
    // g[54].push([39, 1]);

    // g[54].push([40, 1]);
    // g[40].push([54, 1]);

    // g[40].push([55, 1]);
    // g[55].push([40, 1]);

    // g[40].push([41, 1]);
    // g[41].push([40, 1]);

    // g[74].push([73, 1]);
    // g[73].push([74, 1]);

    // g[73].push([71, 1]);
    // g[71].push([73, 1]);

    // g[71].push([68, 1]);
    // g[68].push([71, 1]);

    // g[68].push([69, 1]);
    // g[69].push([68, 1]);

    // g[69].push([77, 1]);
    // g[77].push([69, 1]);

    // g[68].push([76, 1]);
    // g[76].push([68, 1]);

    // g[12].push([13, 1]);
    // g[13].push([12, 1]);

    // g[12].push([11, 1]);
    // g[11].push([12, 1]);

    // g[7].push([9, 1]);
    // g[9].push([7, 1]);

    // g[49].push([27, 1]);
    // g[27].push([49, 1]);

    // g[24].push([23, 1]);
    // g[23].push([24, 1]);

    // g[29].push([47, 1]);
    // g[47].push([29, 1]);

    // g[28].push([47, 1]);
    // g[47].push([28, 1]);

    // g[47].push([42, 1]);
    // g[42].push([47, 1]);

    // g[46].push([42, 1]);
    // g[42].push([46, 1]);

    // g[42].push([48, 1]);
    // g[48].push([42, 1]);

    // g[48].push([55, 1]);
    // g[55].push([48, 1]);

    // g[74].push([41, 1]);
    // g[41].push([74, 1]);

    // g[40].push([72, 1]);
    // g[72].push([40, 1]);

    // g[72].push([53, 1]);
    // g[53].push([72, 1]);

    // g[53].push([43, 1]);
    // g[43].push([53, 1]);

    // g[43].push([75, 1]);
    // g[75].push([43, 1]);

    // g[43].push([44, 1]);
    // g[44].push([43, 1]);

    // g[44].push([75, 1]);
    // g[75].push([44, 1]);

    // g[60].push([43, 1]);
    // g[43].push([60, 1]);

    // g[60].push([44, 1]);
    // g[44].push([60, 1]);

    // g[60].push([75, 1]);
    // g[75].push([60, 1]);

    // g[57].push([58, 1]);
    // g[58].push([57, 1]);

    // g[58].push([62, 1]);
    // g[62].push([58, 1]);

    // g[59].push([56, 1]);
    // g[56].push([59, 1]);

    // g[59].push([60, 1]);
    // g[60].push([59, 1]);

    // g[50].push([70, 1]);
    // g[70].push([50, 1]);

    // g[70].push([75, 1]);
    // g[75].push([70, 1]);

    // g[54].push([38, 1]);
    // g[38].push([54, 1]);

    // g[34].push([35, 1]);
    // g[35].push([34, 1]);

    // g[35].push([32, 1]);
    // g[32].push([35, 1]);

    // g[33].push([46, 1]);
    // g[46].push([33, 1]);

    // g[33].push([39, 1]);
    // g[39].push([33, 1]);

    // g[76].push([44, 1]);
    // g[44].push([76, 1]);

    // g[63].push([76, 1]);
    // g[76].push([63, 1]);

    // g[63].push([44, 1]);
    // g[44].push([63, 1]);

    // g[61].push([65, 1]);
    // g[65].push([61, 1]);

    g[0].push([1, 29.199152675051113]);
    g[1].push([0, 29.199152675051113]);
    g[1].push([2, 35.14318119687972]);
    g[2].push([1, 35.14318119687972]);
    g[2].push([3, 26.89200678210709]);
    g[3].push([2, 26.89200678210709]);
    g[3].push([4, 26.519521713813454]);
    g[4].push([3, 26.519521713813454]);
    g[4].push([5, 118.78127676549582]);
    g[5].push([4, 118.78127676549582]);
    g[5].push([6, 149.0294751929471]);
    g[6].push([5, 149.0294751929471]);
    g[6].push([7, 83.37677724569629]);
    g[6].push([79, 76.35614719077063]);
    g[7].push([6, 83.37677724569629]);
    g[7].push([8, 146.25068731134508]);
    g[7].push([10, 112.11556985357666]);
    g[7].push([9, 188.4334883550912]);
    g[8].push([7, 146.25068731134508]);
    g[8].push([12, 128.5903824661627]);
    g[8].push([11, 95.19030972237144]);
    g[9].push([7, 188.4334883550912]);
    g[10].push([7, 112.11556985357666]);
    g[10].push([13, 103.87102007555963]);
    g[11].push([8, 95.19030972237144]);
    g[11].push([13, 167.32548286817718]);
    g[11].push([12, 101.24369520099518]);
    g[12].push([8, 128.5903824661627]);
    g[12].push([13, 230.78638656022486]);
    g[12].push([11, 101.24369520099518]);
    g[13].push([11, 167.32548286817718]);
    g[13].push([10, 103.87102007555963]);
    g[13].push([14, 72.14449949129936]);
    g[13].push([15, 174.72525281446426]);
    g[13].push([12, 230.78638656022486]);
    g[14].push([13, 72.14449949129936]);
    g[15].push([13, 174.72525281446426]);
    g[15].push([16, 107.0561645640289]);
    g[16].push([15, 107.0561645640289]);
    g[16].push([17, 110.98303802217603]);
    g[17].push([16, 110.98303802217603]);
    g[17].push([18, 85.16617523978461]);
    g[18].push([17, 85.16617523978461]);
    g[18].push([19, 265.218495015027]);
    g[18].push([21, 35.02858394750253]);
    g[19].push([18, 265.218495015027]);
    g[20].push([21, 30.693772470933542]);
    g[20].push([22, 120.5822290181352]);
    g[20].push([45, 167.5746579870266]);
    g[21].push([18, 35.02858394750253]);
    g[21].push([20, 30.693772470933542]);
    g[22].push([20, 120.5822290181352]);
    g[22].push([24, 75.57493581721684]);
    g[23].push([25, 46.028142606115786]);
    g[23].push([24, 35.29485921992826]);
    g[24].push([22, 75.57493581721684]);
    g[24].push([26, 30.338587287618456]);
    g[24].push([23, 35.29485921992826]);
    g[25].push([23, 46.028142606115786]);
    g[26].push([27, 1000]);
    g[26].push([24, 30.338587287618456]);
    g[27].push([28, 68.80735971842397]);
    g[27].push([26, 65]);
    g[27].push([49, 60.33318597780571]);
    g[28].push([49, 66.32655541167726]);
    g[28].push([27, 68.80735971842397]);
    g[28].push([29, 76.98954267791596]);
    g[28].push([47, 93.33910487727525]);
    g[29].push([28, 76.98954267791596]);
    g[29].push([31, 99.46659355431731]);
    g[29].push([30, 114.74226133107946]);
    g[29].push([47, 160.58465846183117]);
    g[30].push([29, 114.74226133107946]);
    g[31].push([33, 28.79492992738019]);
    g[31].push([46, 110.29566817034589]);
    g[31].push([29, 99.46659355431731]);
    g[31].push([47, 107.54564139411535]);
    g[32].push([33, 78.9066516999506]);
    g[32].push([39, 80.88728520711115]);
    g[32].push([35, 50.67120982742434]);
    g[33].push([32, 78.9066516999506]);
    g[33].push([31, 28.79492992738019]);
    g[33].push([46, 109.71455686789758]);
    g[33].push([39, 24.30700243020809]);
    g[34].push([36, 110.03455640134013]);
    g[34].push([35, 24.68930883435595]);
    g[35].push([34, 24.68930883435595]);
    g[35].push([32, 50.67120982742434]);
    g[36].push([37, 170.37730955148254]);
    g[36].push([38, 183.64862443487593]);
    g[36].push([34, 110.03455640134013]);
    g[37].push([50, 90.00902320708786]);
    g[37].push([36, 170.37730955148254]);
    g[37].push([38, 77.28293614417385]);
    g[38].push([37, 77.28293614417385]);
    g[38].push([36, 183.64862443487593]);
    g[38].push([54, 41.32388501811364]);
    g[39].push([32, 80.88728520711115]);
    g[39].push([54, 132.53030881442908]);
    g[39].push([33, 24.30700243020809]);
    g[40].push([54, 105.12585687666446]);
    g[40].push([55, 46.0901705027343]);
    g[40].push([41, 37.85183281083728]);
    g[40].push([72, 39.84793546918767]);
    g[41].push([40, 37.85183281083728]);
    g[41].push([74, 66.45611571869141]);
    g[42].push([47, 127.18951066138496]);
    g[42].push([46, 26.83452587206989]);
    g[42].push([48, 13.385896287418797]);
    g[43].push([53, 20.21925565190039]);
    g[43].push([75, 47.8476216019657]);
    g[43].push([44, 125.60172939422817]);
    g[43].push([60, 134.23665071601542]);
    g[44].push([43, 125.60172939422817]);
    g[44].push([75, 146.1989846707379]);
    g[44].push([60, 115.64158368317436]);
    g[44].push([76, 100.63609409800868]);
    g[44].push([63, 177.20692739572746]);
    g[45].push([47, 82.24393034933763]);
    g[45].push([49, 73.66097649573612]);
    g[45].push([20, 167.5746579870266]);
    g[46].push([31, 110.29566817034589]);
    g[46].push([42, 26.83452587206989]);
    g[46].push([33, 109.71455686789758]);
    g[47].push([45, 82.24393034933763]);
    g[47].push([29, 160.58465846183117]);
    g[47].push([28, 93.33910487727525]);
    g[47].push([42, 127.18951066138496]);
    g[47].push([31, 107.54564139411535]);
    g[48].push([42, 13.385896287418797]);
    g[48].push([55, 67.55984578056034]);
    g[49].push([45, 73.66097649573612]);
    g[49].push([28, 66.32655541167726]);
    g[49].push([27, 60.33318597780571]);
    g[50].push([52, 76.40373927586042]);
    g[50].push([51, 51.14917105483944]);
    g[50].push([37, 90.00902320708786]);
    g[50].push([70, 97.38714929201461]);
    g[51].push([50, 51.14917105483944]);
    g[52].push([56, 91.83239486263767]);
    g[52].push([50, 76.40373927586042]);
    g[53].push([72, 53.39707061989541]);
    g[53].push([43, 20.21925565190039]);
    g[54].push([39, 132.53030881442908]);
    g[54].push([40, 105.12585687666446]);
    g[54].push([38, 41.32388501811364]);
    g[55].push([40, 46.0901705027343]);
    g[55].push([48, 67.55984578056034]);
    g[56].push([52, 91.83239486263767]);
    g[56].push([59, 69.38494079038894]);
    g[57].push([60, 92.78335931687496]);
    g[57].push([59, 134.78873102021024]);
    g[57].push([58, 57.34633893486109]);
    g[58].push([57, 57.34633893486109]);
    g[58].push([62, 44.41340373890889]);
    g[59].push([57, 134.78873102021024]);
    g[59].push([56, 69.38494079038894]);
    g[59].push([60, 148.87451846740342]);
    g[60].push([63, 180.7691847059784]);
    g[60].push([57, 92.78335931687496]);
    g[60].push([43, 134.23665071601542]);
    g[60].push([44, 115.64158368317436]);
    g[60].push([75, 112.35498191496413]);
    g[60].push([59, 148.87451846740342]);
    g[61].push([64, 91.48193231566829]);
    g[61].push([65, 72.88243707636465]);
    g[62].push([58, 44.41340373890889]);
    g[63].push([64, 84.47520924359931]);
    g[63].push([60, 180.7691847059784]);
    g[63].push([76, 163.04693414085764]);
    g[63].push([44, 177.20692739572746]);
    g[64].push([61, 91.48193231566829]);
    g[64].push([63, 84.47520924359931]);
    g[65].push([77, 301.1326221421131]);
    g[65].push([66, 44.04606871337494]);
    g[65].push([61, 72.88243707636465]);
    g[66].push([65, 44.04606871337494]);
    g[66].push([67, 72.9460655867048]);
    g[67].push([66, 72.9460655867048]);
    g[68].push([71, 102.94869041656261]);
    g[68].push([69, 106.167968619136]);
    g[68].push([76, 142.06349924111598]);
    g[69].push([68, 106.167968619136]);
    g[69].push([77, 47.633838362690895]);
    g[70].push([50, 97.38714929201461]);
    g[70].push([75, 55.24846789532361]);
    g[71].push([73, 47.40491695937459]);
    g[71].push([68, 102.94869041656261]);
    g[72].push([40, 39.84793546918767]);
    g[72].push([53, 53.39707061989541]);
    g[73].push([74, 62.581388650813004]);
    g[73].push([71, 47.40491695937459]);
    g[74].push([73, 62.581388650813004]);
    g[74].push([41, 66.45611571869141]);
    g[75].push([43, 47.8476216019657]);
    g[75].push([44, 146.1989846707379]);
    g[75].push([60, 112.35498191496413]);
    g[75].push([70, 55.24846789532361]);
    g[76].push([68, 142.06349924111598]);
    g[76].push([44, 100.63609409800868]);
    g[76].push([63, 163.04693414085764]);
    g[77].push([78, 76.16715378643295]);
    g[77].push([65, 301.1326221421131]);
    g[77].push([69, 47.633838362690895]);
    g[78].push([79, 50.25355741856948]);
    g[78].push([77, 76.16715378643295]);
    g[79].push([6, 76.35614719077063]);
    g[79].push([78, 50.25355741856948]);
    // let viss = new Array(N).fill(0);
    // let lat = [
    //   29.8717137, 29.87145722, 29.87114618, 29.87090678, 29.87067252,
    //   29.86972005, 29.86839243, 29.86847592, 29.86847592, 29.86670752,
    //   29.86831709, 29.8694202, 29.87056477, 29.86774025, 29.87056477,
    //   29.86757302, 29.86664112, 29.86585156, 29.86496993, 29.86328363,
    //   29.86459086, 29.86445898, 29.86353484, 29.86255724, 29.86286063,
    //   29.8621441, 29.86278818, 29.86304172, 29.86283703, 29.86233426,
    //   29.86160886, 29.86304042, 29.86241136, 29.86192986, 29.86218323,
    //   29.86218512, 29.86084124, 29.86208338, 29.86292077, 29.86283958,
    //   29.86372558, 29.8646746, 29.86428848, 29.86414495, 29.86408379,
    //   29.86432296, 29.86400034, 29.86386089, 29.86358137, 29.86350129,
    //   29.86257883, 29.86187868, 29.86285098, 29.86374419, 29.86311615,
    //   29.86448619, 29.86225086, 29.86318128, 29.86364184, 29.86519848,
    //   29.864264, 29.864264, 29.86469712, 29.86545149, 29.86612319, 29.86755136,
    //   29.86818218, 29.86876564, 29.86683778, 29.86742097, 29.8671857,
    //   29.86642522, 29.86525378, 29.86553012, 29.86480429, 29.86472969,
    //   29.86600499, 29.86796008,
    // ];
    // let lat = [
    //   29.871713700618, 29.8714572154971, 29.8711461849945, 29.8709067767322,
    //   29.8706725245797, 29.8697200452047, 29.8683924331066, 29.8684759237076,
    //   29.8667075241522, 29.8683170875252, 29.8694201984969, 29.8705647130903,
    //   29.8677402751631, 29.8705647130903, 29.8675730150736, 29.8666411628854,
    //   29.8658516155731, 29.864969950542, 29.8632830635198, 29.8645908649503,
    //   29.8644584972973, 29.8635348440052, 29.8625572370586, 29.8628606277318,
    //   29.8621441034947, 29.8627881795626, 29.8630410725415, 29.8628370207299,
    //   29.862334260304, 29.8616088571432, 29.8630404215219, 29.8624113562239,
    //   29.8619298575749, 29.8621832617106, 29.8612851161008, 29.8608413241883,
    //   29.8620833975354, 29.8629076533454, 29.8628395875693, 29.8637255791705,
    //   29.864674601446, 29.8642884810446, 29.8641449747023, 29.8643897090005,
    //   29.8643224664616, 29.864000343569, 29.8638608815433, 29.8635340150953,
    //   29.8635021981153, 29.862578883471, 29.8628509884911, 29.8637441882634,
    //   29.8631161544446, 29.8644865193493, 29.8622508569241, 29.8631812840587,
    //   29.863481422803, 29.8651984797476, 29.8646240041819, 29.8646979111879,
    //   29.8654514988257, 29.8661231943652, 29.8675513484764, 29.8681821860716,
    //   29.8687656417155, 29.8668377787565, 29.867420986089, 29.8671859637581,
    //   29.86642524925, 29.8652537793166, 29.8655301239125, 29.8643024611006,
    //   29.8647296934343, 29.8660498582873, 29.8679487585294, 29.8681950563843,
    //   29.8682395068432,
    // ];
    // let log = [
    //   77.89487572, 77.89494066, 77.89500536, 77.89504486, 77.89509651,
    //   77.89565422, 77.895866, 77.8967253, 77.89663947, 77.897771, 77.89766908,
    //   77.8976748, 77.89837647, 77.89914966, 77.89955735, 77.90048432,
    //   77.90020537, 77.90101647, 77.90084159, 77.90278673, 77.90033519,
    //   77.90003371, 77.90005088, 77.90005946, 77.89995187, 77.90002966,
    //   77.89964855, 77.89891362, 77.89848447, 77.89783133, 77.89867759,
    //   77.89719815, 77.89693683, 77.89645672, 77.89633709, 77.89600369,
    //   77.89572716, 77.89460063, 77.89545894, 77.89646637, 77.89574862,
    //   77.8948313, 77.89678395, 77.89640801, 77.89654255, 77.89893347,
    //   77.89691001, 77.89831699, 77.89652377, 77.89888358, 77.89350629,
    //   77.89293766, 77.89316297, 77.8941983, 77.89395154, 77.89590418,
    //   77.89156437, 77.89097428, 77.89052367, 77.89011771, 77.89289112,
    //   77.89289112, 77.89084393, 77.89139271, 77.8910982, 77.89103436,
    //   77.89074898, 77.89013422, 77.89357603, 77.89368546, 77.89321017,
    //   77.89476373, 77.89504856, 77.89433301, 77.8941002, 77.8954741,
    //   77.89333692, 77.89380469,
    // ];
    // let log = [
    //   77.8948757186614, 77.894906593329, 77.895035300445, 77.8950458561043,
    //   77.8950460538207, 77.8958654217505, 77.895860020834, 77.8967523048798,
    //   77.8966374917892, 77.8977710008621, 77.8976667096195, 77.8976746035956,
    //   77.893874640981, 77.899456529257, 77.895573520666, 77.9004824310186,
    //   77.9002053733711, 77.901064737701, 77.9008419535495, 77.9027867371199,
    //   77.900337916803, 77.9003319194341, 77.9000378758247, 77.9000594608078,
    //   77.899951869324, 77.8998645431725, 77.8898136219024, 77.89484486484,
    //   77.897831325262, 77.8976775575091, 77.897815837437, 77.869363838584,
    //   77.8964567184484, 77.896307912845, 77.896036391948, 77.8952701575927,
    //   77.894602968605, 77.895459366912, 77.8964637640043, 77.897846512648,
    //   77.8948312979818, 77.8967380479446, 77.896408052462, 77.8964527491333,
    //   77.8937343710509, 77.8969100112772, 77.893163968386, 77.893585287049,
    //   77.898835304739, 77.8935068285824, 77.892376602172, 77.893126967745,
    //   77.8941952894542, 77.8939515328429, 77.8959041833277, 77.8915463492016,
    //   77.8909748621383, 77.895032721038, 77.890171735308, 77.8928911134516,
    //   77.8928811575516, 77.8908439262886, 77.8913927078247, 77.8910919855425,
    //   77.8910436446109, 77.890478976011, 77.890143215584, 77.8973505602982,
    //   77.8938654859841, 77.8932101722603, 77.8947872573486, 77.8950485587212,
    //   77.894331302228, 77.894010367667, 77.8954741094727, 77.8933639159,
    //   77.89369639502, 77.895437733878, 77.8950322385151,
    // ];
    let lat = [
      29.871713700618, 29.871457215497, 29.871146184995, 29.870906776732,
      29.87067252458, 29.869720045005, 29.868392433161, 29.868475923708,
      29.869790183673, 29.866783107306, 29.868589745322, 29.869420198497,
      29.870289389448, 29.868381869396, 29.868729408453, 29.867573015704,
      29.866641120852, 29.865676357022, 29.864969925595, 29.863283630514,
      29.86459086464, 29.864810151933, 29.863534844095, 29.862557237059,
      29.862860627732, 29.86214410335, 29.862788179653, 29.862921326866,
      29.86296360013, 29.862334260304, 29.861608857143, 29.863040421513,
      29.862310072116, 29.863013686844, 29.862040809636, 29.862112130393,
      29.861144494242, 29.862398684098, 29.862769951162, 29.863026502375,
      29.864084665542, 29.864424119326, 29.864101378117, 29.864158420772,
      29.865107323783, 29.864072272567, 29.864000343569, 29.863776295475,
      29.864070691662, 29.863414314835, 29.862472872246, 29.862023206381,
      29.862479681609, 29.864149815058, 29.863141030956, 29.864119647136,
      29.862592926678, 29.864422941955, 29.864541760629, 29.863211037126,
      29.864251472376, 29.866899416684, 29.864697117799, 29.865585253177,
      29.866123191465, 29.867554091241, 29.867914701798, 29.868508826579,
      29.866723676772, 29.867539625625, 29.863340289496, 29.865959091736,
      29.86413606577, 29.865582638626, 29.86502058338, 29.863834489898,
      29.866004985887, 29.86794873629, 29.868195053638, 29.868293906044,
    ];

    let log = [
      77.8948757186614, 77.8949406593329, 77.8950053600455, 77.8950448561043,
      77.8950965083607, 77.895654217152, 77.8958660020834, 77.8967253048798,
      77.8967845588714, 77.8966350923205, 77.8978805962357, 77.8976748035956,
      77.8979875056736, 77.898930805967, 77.8995626080378, 77.9004843231086,
      77.9002053733711, 77.9005003253582, 77.9008415935459, 77.9027867317199,
      77.9003351926803, 77.9005285230482, 77.9000508785247, 77.9000594608078,
      77.899951869324, 77.9000296643599, 77.8996485471725, 77.8988760626954,
      77.8981641850365, 77.897831325262, 77.8986775875091, 77.8971981537437,
      77.8967948708459, 77.8969011405046, 77.8960791035011, 77.8963215660826,
      77.8955955496981, 77.8945805831857, 77.895258092811, 77.8966495058943,
      77.8953484599659, 77.8953778567684, 77.8966572914127, 77.894176535929,
      77.8934699228411, 77.898703520712, 77.8969100112772, 77.8979218931371,
      77.896523061432, 77.8986147199308, 77.8936511066956, 77.8935393299252,
      77.8928588288493, 77.8943859808217, 77.8952815007463, 77.8958247236319,
      77.8919155098044, 77.891846943234, 77.8912682407039, 77.8918169360841,
      77.8927886016888, 77.8907837929824, 77.8908439262886, 77.8917167963298,
      77.8910981985245, 77.8907470968339, 77.890558076799, 77.890237300797,
      77.8945549866401, 77.893983207494, 77.8937906970622, 77.8951570473042,
      77.894939497646, 77.8953877742897, 77.8954213282119, 77.893849914197,
      77.89333691599, 77.8938367095202, 77.8945737793788, 77.8950823258151,
    ];
    let src;
    let dest;
    src = from;
    dest = to;
    var viss = [];
    let distance1 = dij(src, dest, g, N);
    console.log(distance1);
    let shortest_path = new Set(findE(src, dest, g, N));
    shortest_path = Array.from(shortest_path);
    // fill_weight(g, lat, log);
    // bhar(src, g, N, lat, log, viss);
    //   src = parseInt(prompt("Enter source: "));
    //   dest = parseInt(prompt("Enter destination: "));
    // let curr = new Array(4);
    // let runn = new Array(4);
    // let pend = new Array(4);
    let curr = await currentRides.find().populate("driver_details");
    let pend = await pendingRides.find().populate("driver_details");
    let drivers = await TaxiLocation.find();
    let currrides = [];
    let pendrides = [];
    let rid_array = {};
    let runn = [];
    let b = 0;
    let rid_loc = [];
    drivers.map((el) => {
      if (el?.running) {
        currrides.push([]);
        pendrides.push([]);
        rid_array[el?.ERickId] = b;
        rid_loc.push(el?.loc);
        runn.push(b);
        b++;
      }
    });
    if (runn.length == 0) {
      res.status(300).send("no taxi available now");
      return;
    }
    curr?.map(async (el) => {
      for (let i = 0; i < el?.peeps; i++) {
        let a = [];
        a.push(el?.from);
        a.push(el?.to);
        currrides[rid_array[el?.driver_details?._id]]?.push(a);
      }
    });
    curr = currrides;
    console.log("curr ", curr);
    pend?.map((el) => {
      for (let i = 0; i < el?.peeps; i++) {
        let a = [];
        a.push(el?.from);
        a.push(el?.to);
        pendrides[rid_array[el?.driver_details?._id]]?.push(a);
      }
    });
    pend = pendrides;
    console.log("pend ", pend);
    // console.log("drivers ", drivers);
    console.log("runn ", runn);
    // let loc = new Array(4);
    let vis = new Array(N).fill(0);

    //   for (let i = 0; i < 4; i++) {
    //       loc[i] = parseInt(prompt("Enter loc[" + i + "]: "));
    //   }
    console.log("loc ", rid_loc);
    // loc[0] = 21;
    // loc[1] = 34;
    // loc[2] = 36;
    // loc[3] = 51;

    solve(src, dest, g, curr, runn, pend, rid_loc, vis, peeps);
    // finddest(src, dest, g, curr, pend, rid_loc, N);
    let id = null;

    for (let key in rid_array) {
      if (rid_array[key] === number) {
        id = key;
        break;
      }
    }
    if (number === -1) {
      res.status(300).send("no taxi available now");
      return;
    }
    const arr = Array.from(findE(src, dest, g, N));
    console.log(number);
    const d = dij(src, dest, g, N);
    // const driver_details = await Driver.findById(id).populate();
    const response = {
      userId,
      charge: 12,
      arrival: arrive * 0.001 * 0.05 * 60,
      distance: d * 0.001,
      driver_details: id,
      otp: code,
      from,
      to,
      peeps: peeps,
      shortest_path: arr,
      date: new Date(),
    };
    try {
      if (code) {
        const ride = await pendingRides.create(response);
        // Populate the 'Driver' field using a separate query
        await ride.save();
        const populatedRide = await pendingRides
          .findById(ride._id)
          .populate("driver_details")
          .lean();
        populatedRide["shortest_path"] = shortest_path;
        console.log(populatedRide);
        res.send(populatedRide);
      }
    } catch (error) {
      console.log(error);
    }
  } catch (error) {
    console.log(error);
  }
});

//current rides
PathRoute.get("/current", async (req, res) => {
  try {
    let curr = await currentRides.find().populate("driver_details");
    if (curr) {
      return res.json(curr);
    } else {
      return res.send({ response: "no current rides exits" });
    }
  } catch (error) {
    console.log(error);
  }
});
PathRoute.post("/current", async (req, res) => {
  try {
    const { pendingId, otp } = req.body;

    if (!pendingId) {
      return res
        .status(400)
        .send({ response: "pendingId and otp are required" });
    }

    const ride = await pendingRides.findById(pendingId);

    if (!ride) {
      return res.status(404).send({ response: "Ride not found" });
    }

    if (otp || ride.otp) {
      const response = {
        userId: ride.userId,
        charge: ride.charge,
        distance: ride.distance,
        pend_id: pendingId,
        arrival: ride.arrival,
        driver_details: ride.driver_details,
        peeps: ride.peeps,
        otp: otp,
        from: ride.from,
        to: ride.to,
        pickupLocation: ride.pickupLocation,
        dropoffLocation: ride.dropoffLocation,
        date: new Date(),
      };

      // Add to current rides
      const curRide = await currentRides.create(response);
      const populatedRide = await currentRides
        .findById(curRide._id)
        .populate("driver_details");

      // Save populatedRide
      await populatedRide.save();

      // Delete from pending rides
      await pendingRides.findByIdAndDelete(pendingId);

      res.status(200).send(populatedRide);
    } else {
      res.status(400).send({ response: "Wrong OTP" });
    }
  } catch (error) {
    console.error("Error processing the ride:", error);
    res
      .status(500)
      .send({ response: "An error occurred while processing the ride" });
  }
});

//driver complete
PathRoute.post("/complete", async (req, res) => {
  const { currentId } = req.body;
  if (!currentId) {
    return res.status(400).send({ response: "currentId is required" });
  }

  try {
    const ride = await currentRides.findById(currentId);
    if (ride) {
      const response = {
        userId: ride.userId,
        pend_id: ride?.pend_id,
        charge: ride.charge,
        distance: ride.distance,
        arrival: ride.arrival,
        driver_details: ride.driver_details,
        peeps: ride.peeps,
        otp: ride.otp,
        from: ride.from,
        to: ride.to,
        pickupLocation: ride.pickupLocation,
        dropoffLocation: ride.dropoffLocation,
        date: new Date(),
      };
      const user = await User.findById(ride.userId);
      user.blocked = false;
      await user.save();
      const curHis = await History.create(response);
      const populatedRide = await History.findById(curHis._id).populate(
        "driver_details"
      );

      // Deletion from current rides
      await currentRides.findByIdAndDelete(currentId);

      // Sending response
      res.status(200).send(populatedRide);
    } else {
      return res.status(404).send({ response: "Ride not found" });
    }
  } catch (error) {
    console.error("Error completing the ride:", error);
    return res.status(500).send({ response: "An error occurred" });
  }
});

PathRoute.get("/getLocations", async (req, res) => {
  try {
    const locations = await TaxiLocation.find();
    res.send(locations);
  } catch (error) {
    console.log(error);
  }
});
PathRoute.post("/block", async (req, res) => {
  try {
    const { id, status } = req.body;
    const user = await User.findById(id);
    user.blocked = status;
    await user.save();
    res.status(200);
  } catch (error) {
    console.log(error);
  }
});
module.exports = PathRoute;
