// mixins/sniffer-api.mo
// Public API mixin for the network sniffer

import Types "../types";
import PacketGen "../lib/PacketGen";
import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Order "mo:core/Order";

mixin (
  packets : List.List<Types.Packet>,
  nextId : { var val : Nat },
  rngSeed : { var val : Nat },
  sessionStart : { var val : Int },
) {
  let MAX_PACKETS : Nat = 1000;
  let FLOOD_IP : Text = "10.0.0.99";

  // Returns filtered, paged packets (newest first)
  public query func getPackets(
    limit : Nat,
    offset : Nat,
    protocol : ?Text,
    srcIp : ?Text,
    port : ?Nat,
  ) : async [Types.Packet] {
    // Filter all packets
    let filtered = packets.filter(func(p : Types.Packet) : Bool {
      let protoOk = switch (protocol) {
        case (?proto) { p.protocol == proto };
        case null { true };
      };
      let ipOk = switch (srcIp) {
        case (?ip) { p.srcIp == ip };
        case null { true };
      };
      let portOk = switch (port) {
        case (?pt) { p.srcPort == pt or p.dstPort == pt };
        case null { true };
      };
      protoOk and ipOk and portOk
    });

    // Newest first (reverse by id)
    let sorted = filtered.sort(func(a : Types.Packet, b : Types.Packet) : Order.Order {
      // descending by id
      if (a.id > b.id) { #less } else if (a.id < b.id) { #greater } else { #equal }
    });

    // Apply offset and limit
    let total = sorted.size();
    if (offset >= total) { return [] };
    let fromIdx = offset;
    let toIdx = Nat.min(offset + limit, total);
    sorted.sliceToArray(fromIdx.toInt(), toIdx.toInt())
  };

  // Generate N simulated packets, return total count
  public func generatePackets(count : Nat) : async Nat {
    let now = Time.now();
    // seed from current time if no seed set yet
    if (rngSeed.val == 0) {
      rngSeed.val := Int.abs(now) % 4294967296;
    };
    if (sessionStart.val == 0) {
      sessionStart.val := now;
    };

    var seed = rngSeed.val;
    var i = 0;
    // Every 7th packet is anomalous to simulate flood
    while (i < count) {
      let ts = now + (i * 1_000_000); // 1ms apart
      let id = nextId.val;
      nextId.val += 1;

      let (anomalousTrigger, s0) = PacketGen.randRange(seed, 10);
      seed := s0;

      let (pkt, nextSeed) = if (anomalousTrigger < 2) {
        // ~20% chance of anomalous packet from flood IP
        PacketGen.genAnomalousPacket(id, seed, ts, FLOOD_IP)
      } else {
        PacketGen.genPacket(id, seed, ts)
      };
      seed := nextSeed;

      packets.add(pkt);

      // Enforce circular buffer: evict oldest if over MAX_PACKETS
      while (packets.size() > MAX_PACKETS) {
        ignore packets.removeLast() // we want to remove from front
      };

      i += 1;
    };

    rngSeed.val := seed;
    packets.size()
  };

  // Returns protocol counts and top talkers
  public query func getStats() : async Types.Stats {
    var tcpCount = 0;
    var udpCount = 0;
    var icmpCount = 0;
    let ipCounts = Map.empty<Text, Nat>();

    packets.forEach(func(p : Types.Packet) {
      if (p.protocol == "TCP") { tcpCount += 1 }
      else if (p.protocol == "UDP") { udpCount += 1 }
      else if (p.protocol == "ICMP") { icmpCount += 1 };

      switch (ipCounts.get(p.srcIp)) {
        case (?n) { ipCounts.add(p.srcIp, n + 1) };
        case null { ipCounts.add(p.srcIp, 1) };
      };
    });

    let total = packets.size();
    let elapsed : Float = if (sessionStart.val == 0) { 1.0 } else {
      let ns : Int = Time.now() - sessionStart.val;
      let secs = ns.toFloat() / 1_000_000_000.0;
      if (secs < 1.0) { 1.0 } else { secs }
    };
    let pps : Float = total.toFloat() / elapsed;

    // Build top talkers: sort by count descending, take top 10
    let allTalkers = ipCounts.toArray();
    let sorted = allTalkers.sort(func(a : (Text, Nat), b : (Text, Nat)) : Order.Order {
      if (a.1 > b.1) { #less } else if (a.1 < b.1) { #greater } else { #equal }
    });
    let topCount = Nat.min(10, sorted.size());
    let topTalkers = sorted.sliceToArray(0, topCount.toInt());

    {
      totalPackets = total;
      tcpCount;
      udpCount;
      icmpCount;
      packetsPerSec = pps;
      topTalkers;
    }
  };

  // Detect anomalies from stored packets
  public query func getAnomalies() : async [Types.Anomaly] {
    PacketGen.detectAnomalies(packets)
  };

  // Reset all state
  public func clearPackets() : async () {
    packets.clear();
    nextId.val := 0;
    rngSeed.val := 0;
    sessionStart.val := 0;
  };
};
