// Generated from the project-flight gateway client bundle (trackerdata protobuf schema).
// Do not edit by hand; regenerate with capture/extract-schema.cjs.

export interface SchemaField {
    no: number;
    name: string;
    kind: 'scalar' | 'enum' | 'message';
    T?: number;
    message?: string;
    enumEntries?: [string, number][];
    repeat?: number;
    oneof?: string;
}

export const MESSAGE_FIELDS: Record<string, SchemaField[]> = {
    "google.protobuf.Timestamp": [
        {
            no: 1,
            name: "seconds",
            kind: "scalar",
            T: 3
        },
        {
            no: 2,
            name: "nanos",
            kind: "scalar",
            T: 5
        }
    ],
    "trackerdata.MultiPlanes": [
        {
            no: 1,
            name: "planes",
            kind: "message",
            message: "trackerdata.Plane",
            repeat: 2
        }
    ],
    "trackerdata.MultiLocationData": [
        {
            no: 1,
            name: "locations",
            kind: "message",
            message: "trackerdata.LocationData",
            repeat: 2
        }
    ],
    "trackerdata.Plane": [
        {
            no: 1,
            name: "server_id",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "callsign",
            kind: "scalar",
            T: 9
        },
        {
            no: 3,
            name: "roblox_username",
            kind: "scalar",
            T: 9
        },
        {
            no: 4,
            name: "x",
            kind: "scalar",
            T: 1
        },
        {
            no: 5,
            name: "y",
            kind: "scalar",
            T: 1
        },
        {
            no: 6,
            name: "heading",
            kind: "scalar",
            T: 1
        },
        {
            no: 7,
            name: "altitude",
            kind: "scalar",
            T: 1
        },
        {
            no: 8,
            name: "speed",
            kind: "scalar",
            T: 1
        },
        {
            no: 9,
            name: "model",
            kind: "scalar",
            T: 9
        },
        {
            no: 10,
            name: "livery",
            kind: "scalar",
            T: 9
        },
        {
            no: 11,
            name: "on_ground",
            kind: "scalar",
            T: 8
        }
    ],
    "trackerdata.InternalPlane": [
        {
            no: 1,
            name: "server_id",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "callsign",
            kind: "scalar",
            T: 9
        },
        {
            no: 3,
            name: "roblox_username",
            kind: "scalar",
            T: 9
        },
        {
            no: 4,
            name: "x",
            kind: "scalar",
            T: 1
        },
        {
            no: 5,
            name: "y",
            kind: "scalar",
            T: 1
        },
        {
            no: 6,
            name: "heading",
            kind: "scalar",
            T: 1
        },
        {
            no: 7,
            name: "altitude",
            kind: "scalar",
            T: 1
        },
        {
            no: 8,
            name: "speed",
            kind: "scalar",
            T: 1
        },
        {
            no: 9,
            name: "model",
            kind: "scalar",
            T: 9
        },
        {
            no: 10,
            name: "livery",
            kind: "scalar",
            T: 9
        },
        {
            no: 11,
            name: "on_ground",
            kind: "scalar",
            T: 8
        },
        {
            no: 12,
            name: "timestamp",
            kind: "message",
            message: "google.protobuf.Timestamp"
        }
    ],
    "trackerdata.PlaneAndConnections": [
        {
            no: 1,
            name: "plane",
            kind: "message",
            message: "trackerdata.Plane"
        },
        {
            no: 2,
            name: "connections",
            kind: "scalar",
            T: 5
        }
    ],
    "trackerdata.TopPlanes": [
        {
            no: 1,
            name: "planes",
            kind: "message",
            message: "trackerdata.PlaneAndConnections",
            repeat: 2
        }
    ],
    "trackerdata.UserPlane": [
        {
            no: 1,
            name: "plane",
            kind: "message",
            message: "trackerdata.Plane"
        },
        {
            no: 2,
            name: "locations",
            kind: "message",
            message: "trackerdata.LocationData",
            repeat: 2
        },
        {
            no: 3,
            name: "touchdowns",
            kind: "message",
            message: "trackerdata.TouchDownData",
            repeat: 2
        }
    ],
    "trackerdata.LocationData": [
        {
            no: 1,
            name: "x",
            kind: "scalar",
            T: 1
        },
        {
            no: 2,
            name: "y",
            kind: "scalar",
            T: 1
        },
        {
            no: 3,
            name: "altitude",
            kind: "scalar",
            T: 1
        },
        {
            no: 4,
            name: "speed",
            kind: "scalar",
            T: 1
        },
        {
            no: 5,
            name: "timestamp",
            kind: "message",
            message: "google.protobuf.Timestamp"
        },
        {
            no: 6,
            name: "heading",
            kind: "scalar",
            T: 1
        }
    ],
    "trackerdata.TouchDownData": [
        {
            no: 1,
            name: "x",
            kind: "scalar",
            T: 1
        },
        {
            no: 2,
            name: "y",
            kind: "scalar",
            T: 1
        },
        {
            no: 7,
            name: "relative_x",
            kind: "scalar",
            T: 1
        },
        {
            no: 8,
            name: "relative_y",
            kind: "scalar",
            T: 1
        },
        {
            no: 3,
            name: "airport",
            kind: "scalar",
            T: 9
        },
        {
            no: 4,
            name: "runway",
            kind: "scalar",
            T: 9
        },
        {
            no: 5,
            name: "fpm",
            kind: "scalar",
            T: 1
        },
        {
            no: 6,
            name: "timestamp",
            kind: "message",
            message: "google.protobuf.Timestamp"
        }
    ],
    "trackerdata.ATCPlayer": [
        {
            no: 1,
            name: "roblox_username",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "airport",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.FlightDataRequest": [
        {
            no: 1,
            name: "server_id",
            kind: "scalar",
            T: 9,
            oneof: "request"
        },
        {
            no: 2,
            name: "roblox_username",
            kind: "scalar",
            T: 9,
            oneof: "request"
        }
    ],
    "trackerdata.ClientMessage": [
        {
            no: 1,
            name: "request_id",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "action",
            kind: "enum",
            enumEntries: [
                [
                    "PING",
                    0
                ],
                [
                    "SUBSCRIBE_LIVE_TRAFFIC",
                    1
                ],
                [
                    "SUBSCRIBE_SERVER_TRAFFIC",
                    2
                ],
                [
                    "SUBSCRIBE_USER_PLANE",
                    3
                ],
                [
                    "FETCH_USER_PLANE",
                    4
                ],
                [
                    "FETCH_FLIGHT_HISTORY",
                    5
                ],
                [
                    "FETCH_USER_STATS",
                    6
                ],
                [
                    "UNSUBSCRIBE_LIVE_TRAFFIC",
                    7
                ],
                [
                    "UNSUBSCRIBE_SERVER_TRAFFIC",
                    8
                ],
                [
                    "UNSUBSCRIBE_USER_PLANE",
                    9
                ],
                [
                    "WEBSITE_FOCUS",
                    10
                ],
                [
                    "WEBSITE_UNFOCUS",
                    11
                ],
                [
                    "REVALIDATE",
                    12
                ],
                [
                    "CHALLENGE_RESPONSE",
                    13
                ],
                [
                    "FETCH_HISTORICAL_PLANE",
                    14
                ],
                [
                    "DELETE_HISTORICAL_PLANE",
                    15
                ],
                [
                    "FETCH_USER_AIRPORT_STATS",
                    16
                ],
                [
                    "FETCH_USER_AIRCRAFT_STATS",
                    17
                ],
                [
                    "FETCH_SERVER_FLIGHT_PLANS",
                    18
                ],
                [
                    "FETCH_FLIGHT_PLAN",
                    19
                ],
                [
                    "CREATE_OR_UPDATE_FLIGHT_PLAN",
                    20
                ],
                [
                    "DELETE_FLIGHT_PLAN",
                    21
                ],
                [
                    "FETCH_SAVED_FLIGHT_PLANS",
                    22
                ],
                [
                    "SAVE_FLIGHT_PLAN",
                    23
                ],
                [
                    "UNSAVE_FLIGHT_PLAN",
                    24
                ],
                [
                    "SUBSCRIBE_METAR",
                    25
                ],
                [
                    "UNSUBSCRIBE_METAR",
                    26
                ]
            ]
        },
        {
            no: 3,
            name: "plane_request",
            kind: "message",
            message: "trackerdata.FlightDataRequest",
            oneof: "payload"
        },
        {
            no: 4,
            name: "handshake",
            kind: "message",
            message: "trackerdata.HandshakeRequest",
            oneof: "payload"
        },
        {
            no: 5,
            name: "revalidate",
            kind: "message",
            message: "trackerdata.RevalidateResponse",
            oneof: "payload"
        },
        {
            no: 6,
            name: "challenge_response",
            kind: "message",
            message: "trackerdata.ChallengeResponse",
            oneof: "payload"
        },
        {
            no: 7,
            name: "flight_history_request",
            kind: "message",
            message: "trackerdata.FlightHistoryRequest",
            oneof: "payload"
        },
        {
            no: 8,
            name: "user_stats_request",
            kind: "message",
            message: "trackerdata.UserStatsRequest",
            oneof: "payload"
        },
        {
            no: 9,
            name: "plane_by_id_request",
            kind: "message",
            message: "trackerdata.PlaneByIdRequest",
            oneof: "payload"
        },
        {
            no: 10,
            name: "server_flight_plans_request",
            kind: "message",
            message: "trackerdata.ServerFlightPlansRequest",
            oneof: "payload"
        },
        {
            no: 11,
            name: "flight_plan_query_request",
            kind: "message",
            message: "trackerdata.FlightPlanQueryRequest",
            oneof: "payload"
        },
        {
            no: 12,
            name: "update_flight_plan_request",
            kind: "message",
            message: "trackerdata.UpdateFlightPlanRequest",
            oneof: "payload"
        },
        {
            no: 13,
            name: "delete_flight_plan_request",
            kind: "message",
            message: "trackerdata.DeleteFlightPlanRequest",
            oneof: "payload"
        },
        {
            no: 14,
            name: "save_flight_plan_request",
            kind: "message",
            message: "trackerdata.SaveFlightPlanRequest",
            oneof: "payload"
        },
        {
            no: 15,
            name: "unsave_flight_plan_request",
            kind: "message",
            message: "trackerdata.UnsaveFlightPlanRequest",
            oneof: "payload"
        },
        {
            no: 16,
            name: "subscribe_metar_request",
            kind: "message",
            message: "trackerdata.SubscribeMetarRequest",
            oneof: "payload"
        }
    ],
    "trackerdata.RevalidateRequest": [],
    "trackerdata.RevalidateResponse": [
        {
            no: 1,
            name: "token",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.ChallengeRequest": [
        {
            no: 1,
            name: "challenge_id",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.ChallengeResponse": [
        {
            no: 1,
            name: "signed_challenge",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.HandshakeRequest": [
        {
            no: 1,
            name: "hello",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.HandshakeResponse": [
        {
            no: 1,
            name: "seed",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.PongResponse": [],
    "trackerdata.EncryptedMessage": [
        {
            no: 1,
            name: "data",
            kind: "scalar",
            T: 12
        }
    ],
    "trackerdata.TouchdownEvent": [
        {
            no: 1,
            name: "roblox_username",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "touchdown",
            kind: "message",
            message: "trackerdata.TouchDownData"
        }
    ],
    "trackerdata.PlanDepartureData": [
        {
            no: 1,
            name: "departure_airport",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "arrival_airport",
            kind: "scalar",
            T: 9
        },
        {
            no: 3,
            name: "alternate_airport",
            kind: "scalar",
            T: 9
        },
        {
            no: 4,
            name: "taxi_out_in_time",
            kind: "scalar",
            T: 5,
            repeat: 1
        }
    ],
    "trackerdata.PlanSelectionsData": [
        {
            no: 1,
            name: "flight_type",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "flight_rules",
            kind: "scalar",
            T: 9
        },
        {
            no: 3,
            name: "departure_runway",
            kind: "scalar",
            T: 9
        },
        {
            no: 4,
            name: "arrival_runway",
            kind: "scalar",
            T: 9
        },
        {
            no: 5,
            name: "altitude",
            kind: "scalar",
            T: 1
        },
        {
            no: 6,
            name: "units",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.PlanAircraftData": [
        {
            no: 1,
            name: "airline",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "flight_number",
            kind: "scalar",
            T: 9
        },
        {
            no: 3,
            name: "callsign",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.PlanRouteData": [
        {
            no: 1,
            name: "route",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "avoid",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.FlightPlanData": [
        {
            no: 1,
            name: "id",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "user",
            kind: "scalar",
            T: 9
        },
        {
            no: 3,
            name: "active",
            kind: "scalar",
            T: 8
        },
        {
            no: 4,
            name: "version",
            kind: "scalar",
            T: 5
        },
        {
            no: 5,
            name: "departure",
            kind: "message",
            message: "trackerdata.PlanDepartureData"
        },
        {
            no: 6,
            name: "selections",
            kind: "message",
            message: "trackerdata.PlanSelectionsData"
        },
        {
            no: 7,
            name: "aircraft_info",
            kind: "message",
            message: "trackerdata.PlanAircraftData"
        },
        {
            no: 8,
            name: "route_info",
            kind: "message",
            message: "trackerdata.PlanRouteData"
        },
        {
            no: 9,
            name: "created_at",
            kind: "message",
            message: "google.protobuf.Timestamp"
        },
        {
            no: 10,
            name: "updated_at",
            kind: "message",
            message: "google.protobuf.Timestamp"
        }
    ],
    "trackerdata.SavedFlightPlanData": [
        {
            no: 1,
            name: "id",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "user",
            kind: "scalar",
            T: 9
        },
        {
            no: 3,
            name: "plan_id",
            kind: "scalar",
            T: 9
        },
        {
            no: 4,
            name: "version",
            kind: "scalar",
            T: 5
        },
        {
            no: 5,
            name: "departure",
            kind: "message",
            message: "trackerdata.PlanDepartureData"
        },
        {
            no: 6,
            name: "selections",
            kind: "message",
            message: "trackerdata.PlanSelectionsData"
        },
        {
            no: 7,
            name: "aircraft_info",
            kind: "message",
            message: "trackerdata.PlanAircraftData"
        },
        {
            no: 8,
            name: "route_info",
            kind: "message",
            message: "trackerdata.PlanRouteData"
        },
        {
            no: 9,
            name: "created_at",
            kind: "message",
            message: "google.protobuf.Timestamp"
        }
    ],
    "trackerdata.FlightHistoryRequest": [
        {
            no: 1,
            name: "roblox_username",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "page",
            kind: "scalar",
            T: 5
        },
        {
            no: 3,
            name: "size",
            kind: "scalar",
            T: 5
        }
    ],
    "trackerdata.FlightHistoryItem": [
        {
            no: 1,
            name: "id",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "server_id",
            kind: "scalar",
            T: 9
        },
        {
            no: 3,
            name: "roblox_username",
            kind: "scalar",
            T: 9
        },
        {
            no: 4,
            name: "callsign",
            kind: "scalar",
            T: 9
        },
        {
            no: 5,
            name: "model",
            kind: "scalar",
            T: 9
        },
        {
            no: 6,
            name: "livery",
            kind: "scalar",
            T: 9
        },
        {
            no: 7,
            name: "x",
            kind: "scalar",
            T: 1
        },
        {
            no: 8,
            name: "y",
            kind: "scalar",
            T: 1
        },
        {
            no: 9,
            name: "heading",
            kind: "scalar",
            T: 1
        },
        {
            no: 10,
            name: "altitude",
            kind: "scalar",
            T: 1
        },
        {
            no: 11,
            name: "speed",
            kind: "scalar",
            T: 1
        },
        {
            no: 12,
            name: "on_ground",
            kind: "scalar",
            T: 8
        },
        {
            no: 13,
            name: "status",
            kind: "scalar",
            T: 9
        },
        {
            no: 14,
            name: "created_at",
            kind: "message",
            message: "google.protobuf.Timestamp"
        },
        {
            no: 15,
            name: "flight_plan",
            kind: "message",
            message: "trackerdata.FlightPlanData"
        },
        {
            no: 16,
            name: "touchdowns",
            kind: "message",
            message: "trackerdata.TouchDownData",
            repeat: 2
        }
    ],
    "trackerdata.FlightHistoryResponse": [
        {
            no: 1,
            name: "items",
            kind: "message",
            message: "trackerdata.FlightHistoryItem",
            repeat: 2
        }
    ],
    "trackerdata.PlaneByIdRequest": [
        {
            no: 1,
            name: "plane_id",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.HistoricalPlaneResponse": [
        {
            no: 1,
            name: "id",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "server_id",
            kind: "scalar",
            T: 9
        },
        {
            no: 3,
            name: "roblox_username",
            kind: "scalar",
            T: 9
        },
        {
            no: 4,
            name: "callsign",
            kind: "scalar",
            T: 9
        },
        {
            no: 5,
            name: "model",
            kind: "scalar",
            T: 9
        },
        {
            no: 6,
            name: "livery",
            kind: "scalar",
            T: 9
        },
        {
            no: 7,
            name: "x",
            kind: "scalar",
            T: 1
        },
        {
            no: 8,
            name: "y",
            kind: "scalar",
            T: 1
        },
        {
            no: 9,
            name: "heading",
            kind: "scalar",
            T: 1
        },
        {
            no: 10,
            name: "altitude",
            kind: "scalar",
            T: 1
        },
        {
            no: 11,
            name: "speed",
            kind: "scalar",
            T: 1
        },
        {
            no: 12,
            name: "on_ground",
            kind: "scalar",
            T: 8
        },
        {
            no: 13,
            name: "created_at",
            kind: "message",
            message: "google.protobuf.Timestamp"
        },
        {
            no: 14,
            name: "flight_plan",
            kind: "message",
            message: "trackerdata.FlightPlanData"
        },
        {
            no: 15,
            name: "touchdowns",
            kind: "message",
            message: "trackerdata.TouchDownData",
            repeat: 2
        }
    ],
    "trackerdata.UserStatsRequest": [
        {
            no: 1,
            name: "roblox_username",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.UserStatsResponse": [
        {
            no: 1,
            name: "roblox_username",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "total_flights",
            kind: "scalar",
            T: 3
        },
        {
            no: 3,
            name: "total_flight_hours",
            kind: "scalar",
            T: 1
        },
        {
            no: 4,
            name: "most_visited_airport",
            kind: "scalar",
            T: 9
        },
        {
            no: 5,
            name: "most_visited_airport_count",
            kind: "scalar",
            T: 5
        },
        {
            no: 6,
            name: "most_flown_aircraft",
            kind: "scalar",
            T: 9
        },
        {
            no: 7,
            name: "most_flown_aircraft_count",
            kind: "scalar",
            T: 5
        },
        {
            no: 8,
            name: "last_flight_at",
            kind: "message",
            message: "google.protobuf.Timestamp"
        },
        {
            no: 9,
            name: "current_streak",
            kind: "scalar",
            T: 5
        },
        {
            no: 10,
            name: "longest_streak",
            kind: "scalar",
            T: 5
        }
    ],
    "trackerdata.AirportStat": [
        {
            no: 1,
            name: "airport",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "visits",
            kind: "scalar",
            T: 5
        }
    ],
    "trackerdata.UserAirportStatsResponse": [
        {
            no: 1,
            name: "stats",
            kind: "message",
            message: "trackerdata.AirportStat",
            repeat: 2
        }
    ],
    "trackerdata.AircraftStat": [
        {
            no: 1,
            name: "aircraft",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "count",
            kind: "scalar",
            T: 5
        }
    ],
    "trackerdata.UserAircraftStatsResponse": [
        {
            no: 1,
            name: "stats",
            kind: "message",
            message: "trackerdata.AircraftStat",
            repeat: 2
        }
    ],
    "trackerdata.ServerFlightPlansRequest": [
        {
            no: 1,
            name: "server_id",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.FlightPlansResponse": [
        {
            no: 1,
            name: "plans",
            kind: "message",
            message: "trackerdata.FlightPlanData",
            repeat: 2
        }
    ],
    "trackerdata.FlightPlanQueryRequest": [
        {
            no: 1,
            name: "id",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "username",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.FlightPlanResponse": [
        {
            no: 1,
            name: "plan",
            kind: "message",
            message: "trackerdata.FlightPlanData"
        }
    ],
    "trackerdata.UpdateFlightPlanRequest": [
        {
            no: 1,
            name: "id",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "version",
            kind: "scalar",
            T: 5
        },
        {
            no: 3,
            name: "departure_airport",
            kind: "scalar",
            T: 9
        },
        {
            no: 4,
            name: "arrival_airport",
            kind: "scalar",
            T: 9
        },
        {
            no: 5,
            name: "alternate_airport",
            kind: "scalar",
            T: 9
        },
        {
            no: 6,
            name: "taxi_out_in_time",
            kind: "scalar",
            T: 5,
            repeat: 1
        },
        {
            no: 7,
            name: "flight_type",
            kind: "scalar",
            T: 9
        },
        {
            no: 8,
            name: "flight_rules",
            kind: "scalar",
            T: 9
        },
        {
            no: 9,
            name: "departure_runway",
            kind: "scalar",
            T: 9
        },
        {
            no: 10,
            name: "arrival_runway",
            kind: "scalar",
            T: 9
        },
        {
            no: 11,
            name: "altitude",
            kind: "scalar",
            T: 1
        },
        {
            no: 12,
            name: "units",
            kind: "scalar",
            T: 9
        },
        {
            no: 13,
            name: "airline",
            kind: "scalar",
            T: 9
        },
        {
            no: 14,
            name: "flight_number",
            kind: "scalar",
            T: 9
        },
        {
            no: 15,
            name: "callsign",
            kind: "scalar",
            T: 9
        },
        {
            no: 16,
            name: "route",
            kind: "scalar",
            T: 9
        },
        {
            no: 17,
            name: "avoid",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.UpdateFlightPlanResponse": [
        {
            no: 1,
            name: "id",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "message",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.DeleteFlightPlanRequest": [
        {
            no: 1,
            name: "id",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.SaveFlightPlanRequest": [
        {
            no: 1,
            name: "id",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.UnsaveFlightPlanRequest": [
        {
            no: 1,
            name: "id",
            kind: "scalar",
            T: 9
        }
    ],
    "trackerdata.SavedFlightPlansResponse": [
        {
            no: 1,
            name: "plans",
            kind: "message",
            message: "trackerdata.SavedFlightPlanData",
            repeat: 2
        }
    ],
    "trackerdata.SubscribeMetarRequest": [],
    "trackerdata.MetarResponse": [
        {
            no: 1,
            name: "raw_metar",
            kind: "scalar",
            T: 12
        }
    ],
    "trackerdata.ServerMessage": [
        {
            no: 1,
            name: "request_id",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "success",
            kind: "scalar",
            T: 8
        },
        {
            no: 3,
            name: "error_message",
            kind: "scalar",
            T: 9
        },
        {
            no: 4,
            name: "timestamp",
            kind: "message",
            message: "google.protobuf.Timestamp"
        },
        {
            no: 5,
            name: "planes",
            kind: "message",
            message: "trackerdata.MultiPlanes",
            oneof: "payload"
        },
        {
            no: 6,
            name: "plane",
            kind: "message",
            message: "trackerdata.UserPlane",
            oneof: "payload"
        },
        {
            no: 7,
            name: "top_planes",
            kind: "message",
            message: "trackerdata.TopPlanes",
            oneof: "payload"
        },
        {
            no: 8,
            name: "handshake",
            kind: "message",
            message: "trackerdata.HandshakeResponse",
            oneof: "payload"
        },
        {
            no: 9,
            name: "revalidate",
            kind: "message",
            message: "trackerdata.RevalidateRequest",
            oneof: "payload"
        },
        {
            no: 10,
            name: "pong",
            kind: "message",
            message: "trackerdata.PongResponse",
            oneof: "payload"
        },
        {
            no: 11,
            name: "challenge",
            kind: "message",
            message: "trackerdata.ChallengeRequest",
            oneof: "payload"
        },
        {
            no: 12,
            name: "touchdown_event",
            kind: "message",
            message: "trackerdata.TouchdownEvent",
            oneof: "payload"
        },
        {
            no: 13,
            name: "flight_history",
            kind: "message",
            message: "trackerdata.FlightHistoryResponse",
            oneof: "payload"
        },
        {
            no: 14,
            name: "user_stats",
            kind: "message",
            message: "trackerdata.UserStatsResponse",
            oneof: "payload"
        },
        {
            no: 15,
            name: "user_airport_stats",
            kind: "message",
            message: "trackerdata.UserAirportStatsResponse",
            oneof: "payload"
        },
        {
            no: 16,
            name: "user_aircraft_stats",
            kind: "message",
            message: "trackerdata.UserAircraftStatsResponse",
            oneof: "payload"
        },
        {
            no: 17,
            name: "historical_plane",
            kind: "message",
            message: "trackerdata.HistoricalPlaneResponse",
            oneof: "payload"
        },
        {
            no: 18,
            name: "flight_plans",
            kind: "message",
            message: "trackerdata.FlightPlansResponse",
            oneof: "payload"
        },
        {
            no: 19,
            name: "flight_plan",
            kind: "message",
            message: "trackerdata.FlightPlanResponse",
            oneof: "payload"
        },
        {
            no: 20,
            name: "update_flight_plan_response",
            kind: "message",
            message: "trackerdata.UpdateFlightPlanResponse",
            oneof: "payload"
        },
        {
            no: 21,
            name: "saved_flight_plans",
            kind: "message",
            message: "trackerdata.SavedFlightPlansResponse",
            oneof: "payload"
        },
        {
            no: 22,
            name: "metar",
            kind: "message",
            message: "trackerdata.MetarResponse",
            oneof: "payload"
        }
    ],
    "trackerdata.InternalLocationPoint": [
        {
            no: 1,
            name: "x",
            kind: "scalar",
            T: 1
        },
        {
            no: 2,
            name: "y",
            kind: "scalar",
            T: 1
        },
        {
            no: 3,
            name: "altitude",
            kind: "scalar",
            T: 1
        },
        {
            no: 4,
            name: "speed",
            kind: "scalar",
            T: 1
        },
        {
            no: 5,
            name: "heading",
            kind: "scalar",
            T: 1
        },
        {
            no: 6,
            name: "timestamp",
            kind: "scalar",
            T: 3
        }
    ],
    "trackerdata.PlaneLocationHistory": [
        {
            no: 1,
            name: "username",
            kind: "scalar",
            T: 9
        },
        {
            no: 2,
            name: "locations",
            kind: "message",
            message: "trackerdata.InternalLocationPoint",
            repeat: 2
        }
    ]
};
