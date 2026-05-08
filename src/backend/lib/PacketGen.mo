// lib/PacketGen.mo
// Pseudo-random packet generation and anomaly detection logic

import Types "../types";
import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Float "mo:core/Float";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Text "mo:core/Text";

module {
  // Seed-based LCG pseudo-random number generator
  // Returns (value, nextSeed)
  public func lcgNext(seed : Nat) : (Nat, Nat) {
    let next = (seed * 1664525 + 1013904223) % 4294967296;
    (next, next)
  };

  // Generate a number in [0, max)
  public func randRange(seed : Nat, maxVal : Nat) : (Nat, Nat) {
    let (v, s) = lcgNext(seed);
    (v % maxVal, s)
  };

  // Build an IP string from components
  func buildIp(a : Nat, b : Nat, c : Nat, d : Nat) : Text {
    a.toText() # "." # b.toText() # "." # c.toText() # "." # d.toText()
  };

  // Generate a realistic private-range IP address
  public func genIp(seed : Nat) : (Text, Nat) {
    let (range, s1) = randRange(seed, 3);
    if (range == 0) {
      // 192.168.x.x
      let (c, s2) = randRange(s1, 256);
      let (d, s3) = randRange(s2, 254);
      (buildIp(192, 168, c, d + 1), s3)
    } else if (range == 1) {
      // 10.x.x.x
      let (b, s2) = randRange(s1, 256);
      let (c, s3) = randRange(s2, 256);
      let (d, s4) = randRange(s3, 254);
      (buildIp(10, b, c, d + 1), s4)
    } else {
      // 172.16.x.x
      let (c, s2) = randRange(s1, 256);
      let (d, s3) = randRange(s2, 254);
      (buildIp(172, 16, c, d + 1), s3)
    }
  };

  // Well-known dst ports with weights
  let knownPorts : [Nat] = [80, 443, 22, 53, 21, 8080, 3306, 5432, 6379, 27017];

  // Generate a realistic destination port
  public func genDstPort(seed : Nat) : (Nat, Nat) {
    let (useKnown, s1) = randRange(seed, 10);
    if (useKnown < 6) {
      let (idx, s2) = randRange(s1, knownPorts.size());
      (knownPorts[idx], s2)
    } else {
      // High ephemeral port 1024–65535
      let (p, s2) = randRange(s1, 64511);
      (p + 1024, s2)
    }
  };

  // Generate a source port (always high ephemeral)
  public func genSrcPort(seed : Nat) : (Nat, Nat) {
    let (p, s) = randRange(seed, 64511);
    (p + 1024, s)
  };

  // Generate a protocol: TCP 60%, UDP 30%, ICMP 10%
  public func genProtocol(seed : Nat) : (Text, Nat) {
    let (v, s) = randRange(seed, 10);
    if (v < 6) { ("TCP", s) }
    else if (v < 9) { ("UDP", s) }
    else { ("ICMP", s) }
  };

  // Generate a short payload preview based on protocol/port
  public func genPayload(protocol : Text, dstPort : Nat, seed : Nat) : (Text, Nat) {
    let (v, s) = randRange(seed, 4);
    let payloads : [Text] = if (dstPort == 80 or dstPort == 8080) {
      ["GET / HTTP/1.1", "POST /api/data HTTP/1.1", "HTTP/1.1 200 OK", "GET /favicon.ico HTTP/1.1"]
    } else if (dstPort == 443) {
      ["TLS ClientHello", "TLS ApplicationData", "TLS Handshake", "TLS Alert"]
    } else if (dstPort == 22) {
      ["SSH-2.0-OpenSSH", "SSH handshake", "SSH channel data", "SSH key exchange"]
    } else if (dstPort == 53) {
      ["DNS Query A", "DNS Query AAAA", "DNS Response", "DNS NXDOMAIN"]
    } else if (protocol == "ICMP") {
      ["ICMP Echo Request", "ICMP Echo Reply", "ICMP Dest Unreachable", "ICMP TTL Exceeded"]
    } else {
      ["[DATA]", "[PAYLOAD]", "[BINARY]", "[STREAM]"]
    };
    (payloads[v], s)
  };

  // Generate one packet, returns the packet and the next seed
  public func genPacket(id : Nat, seed : Nat, timestamp : Int) : (Types.Packet, Nat) {
    let (srcIp, s1) = genIp(seed);
    let (dstIp, s2) = genIp(s1);
    let (protocol, s3) = genProtocol(s2);
    let (srcPort, _s4) = genSrcPort(s3);
    let (dstPort, s5) = if (protocol == "ICMP") { (0, s3) } else { genDstPort(s3) };
    let (finalSrcPort, _s6) = if (protocol == "ICMP") { (0, s5) } else { (srcPort, s5) };
    let (payload, s7) = genPayload(protocol, dstPort, s5);
    let packet : Types.Packet = {
      id;
      srcIp;
      dstIp;
      protocol;
      srcPort = finalSrcPort;
      dstPort;
      payload;
      timestamp;
    };
    (packet, s7)
  };

  // Generate one anomalous packet: a fixed IP floods with high frequency
  public func genAnomalousPacket(id : Nat, seed : Nat, timestamp : Int, floodIp : Text) : (Types.Packet, Nat) {
    let (dstIp, s1) = genIp(seed);
    let (dstPort, s2) = genDstPort(s1);
    let (payload, s3) = genPayload("TCP", dstPort, s2);
    let packet : Types.Packet = {
      id;
      srcIp = floodIp;
      dstIp;
      protocol = "TCP";
      srcPort = 54321;
      dstPort;
      payload;
      timestamp;
    };
    (packet, s3)
  };

  // Detect anomalies: IPs with >100 packets in any 5-second window
  // windowNs = 5_000_000_000 nanoseconds
  public func detectAnomalies(packets : List.List<Types.Packet>) : [Types.Anomaly] {
    let windowNs : Int = 5_000_000_000;
    // Build a map of ip -> list of timestamps
    let ipTimes = Map.empty<Text, List.List<Int>>();
    packets.forEach(func(p : Types.Packet) {
      switch (ipTimes.get(p.srcIp)) {
        case (?times) { times.add(p.timestamp) };
        case null {
          let times = List.empty<Int>();
          times.add(p.timestamp);
          ipTimes.add(p.srcIp, times);
        };
      };
    });

    // For each IP, find if any 5-second window has >100 packets
    let anomalies = List.empty<Types.Anomaly>();
    for ((ip, times) in ipTimes.entries()) {
      let sorted = times.sort();
      let arr = sorted.toArray();
      let n = arr.size();
      var i = 0;
      label outer while (i < n) {
        let windowStart = arr[i];
        // count packets within [windowStart, windowStart + 5s)
        var count = 0;
        var j = i;
        while (j < n and arr[j] < windowStart + windowNs) {
          count += 1;
          j += 1;
        };
        if (count > 100) {
          anomalies.add({
            ip;
            count;
            windowStart;
            message = "High packet rate from " # ip # ": " # count.toText() # " packets in 5s window";
          });
          i := j; // skip past this window
        } else {
          i += 1;
        };
      };
    };
    anomalies.toArray()
  };
};
