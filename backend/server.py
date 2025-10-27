from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict
import uuid
from datetime import datetime, time
import math

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ==================== DATA MODELS ====================

class Station(BaseModel):
    id: str
    name: str
    code: str
    line: str  # "blue" or "red"
    order: int
    latitude: float
    longitude: float
    operational: bool
    interchange: bool = False
    amenities: List[str] = []
    nearby_places: List[str] = []

class RouteRequest(BaseModel):
    source_id: str
    destination_id: str

class RouteResponse(BaseModel):
    source: Dict
    destination: Dict
    stations: List[Dict]
    distance_km: float
    travel_time_minutes: int
    fare: int
    interchanges: List[Dict]
    instructions: List[str]

class FareRequest(BaseModel):
    source_id: str
    destination_id: str
    user_type: str = "normal"  # normal, student, smart_card

class FareResponse(BaseModel):
    base_fare: int
    tax: int
    total: int
    distance_km: float
    user_type: str

class NearbyRequest(BaseModel):
    latitude: float
    longitude: float
    limit: int = 5

# ==================== METRO DATA ====================

BLUE_LINE_STATIONS = [
    {
        "id": "BL01",
        "name": "ISBT (Patliputra Bus Terminal)",
        "code": "ISBT",
        "line": "blue",
        "order": 1,
        "latitude": 25.5941,
        "longitude": 85.1376,
        "operational": True,
        "interchange": False,
        "amenities": ["parking", "atm", "toilet", "lift", "escalator"],
        "nearby_places": ["Patliputra Bus Terminal", "ISBT Complex"]
    },
    {
        "id": "BL02",
        "name": "Zero Mile",
        "code": "ZERO",
        "line": "blue",
        "order": 2,
        "latitude": 25.5975,
        "longitude": 85.1420,
        "operational": True,
        "interchange": False,
        "amenities": ["atm", "toilet", "lift"],
        "nearby_places": ["Boring Road", "Commercial Area"]
    },
    {
        "id": "BL03",
        "name": "Bhoothnath",
        "code": "BHTH",
        "line": "blue",
        "order": 3,
        "latitude": 25.6015,
        "longitude": 85.1490,
        "operational": True,
        "interchange": False,
        "amenities": ["toilet", "lift", "parking"],
        "nearby_places": ["Bhoothnath Market", "Exhibition Road"]
    },
    {
        "id": "BL04",
        "name": "Patna Junction",
        "code": "PTNJ",
        "line": "blue",
        "order": 4,
        "latitude": 25.6093,
        "longitude": 85.1376,
        "operational": False,
        "interchange": True,
        "amenities": ["parking", "atm", "toilet", "lift", "escalator", "food_court"],
        "nearby_places": ["Patna Junction Railway Station", "Fraser Road"]
    },
    {
        "id": "BL05",
        "name": "Akashvani",
        "code": "AKSH",
        "line": "blue",
        "order": 5,
        "latitude": 25.6138,
        "longitude": 85.1465,
        "operational": False,
        "interchange": False,
        "amenities": ["atm", "toilet", "lift"],
        "nearby_places": ["All India Radio", "Income Tax Office"]
    },
    {
        "id": "BL06",
        "name": "Gandhi Maidan",
        "code": "GDMD",
        "line": "blue",
        "order": 6,
        "latitude": 25.6189,
        "longitude": 85.1534,
        "operational": False,
        "interchange": False,
        "amenities": ["parking", "atm", "toilet", "lift"],
        "nearby_places": ["Gandhi Maidan Ground", "Golghar"]
    },
    {
        "id": "BL07",
        "name": "PMCH",
        "code": "PMCH",
        "line": "blue",
        "order": 7,
        "latitude": 25.6245,
        "longitude": 85.1612,
        "operational": False,
        "interchange": False,
        "amenities": ["parking", "atm", "toilet", "lift", "medical"],
        "nearby_places": ["Patna Medical College Hospital", "Ashok Rajpath"]
    },
    {
        "id": "BL08",
        "name": "Patna Science College",
        "code": "PSC",
        "line": "blue",
        "order": 8,
        "latitude": 25.6301,
        "longitude": 85.1690,
        "operational": False,
        "interchange": False,
        "amenities": ["atm", "toilet", "lift"],
        "nearby_places": ["Patna Science College", "Bailey Road"]
    },
    {
        "id": "BL09",
        "name": "Moin-ul-Haq Stadium",
        "code": "MHSD",
        "line": "blue",
        "order": 9,
        "latitude": 25.6357,
        "longitude": 85.1768,
        "operational": False,
        "interchange": False,
        "amenities": ["parking", "toilet", "lift"],
        "nearby_places": ["Moin-ul-Haq Stadium", "Rajendra Nagar"]
    },
    {
        "id": "BL10",
        "name": "Rajendra Nagar",
        "code": "RJNR",
        "line": "blue",
        "order": 10,
        "latitude": 25.6413,
        "longitude": 85.1846,
        "operational": False,
        "interchange": False,
        "amenities": ["atm", "toilet", "lift", "parking"],
        "nearby_places": ["Rajendra Nagar Terminal", "Kankarbagh"]
    },
    {
        "id": "BL11",
        "name": "Malahi Pakri",
        "code": "MLHP",
        "line": "blue",
        "order": 11,
        "latitude": 25.6469,
        "longitude": 85.1924,
        "operational": False,
        "interchange": True,
        "amenities": ["parking", "atm", "toilet", "lift", "escalator"],
        "nearby_places": ["Patna Airport Road", "Beur"]
    },
    {
        "id": "BL12",
        "name": "Khemnichak",
        "code": "KHMN",
        "line": "blue",
        "order": 12,
        "latitude": 25.6525,
        "longitude": 85.2002,
        "operational": False,
        "interchange": True,
        "amenities": ["parking", "atm", "toilet", "lift"],
        "nearby_places": ["Khemnichak", "Patna Airport"]
    }
]

RED_LINE_STATIONS = [
    {
        "id": "RL01",
        "name": "Danapur Cantonment",
        "code": "DNPR",
        "line": "red",
        "order": 1,
        "latitude": 25.6353,
        "longitude": 85.0418,
        "operational": False,
        "interchange": False,
        "amenities": ["parking", "atm", "toilet", "lift"],
        "nearby_places": ["Danapur Railway Station", "Cantonment Area"]
    },
    {
        "id": "RL02",
        "name": "Saguna Mor",
        "code": "SGMR",
        "line": "red",
        "order": 2,
        "latitude": 25.6289,
        "longitude": 85.0623,
        "operational": False,
        "interchange": False,
        "amenities": ["atm", "toilet", "lift"],
        "nearby_places": ["Saguna More", "Danapur Road"]
    },
    {
        "id": "RL03",
        "name": "RPS Mor",
        "code": "RPSR",
        "line": "red",
        "order": 3,
        "latitude": 25.6201,
        "longitude": 85.0845,
        "operational": False,
        "interchange": False,
        "amenities": ["toilet", "lift"],
        "nearby_places": ["RPS More", "West Patna"]
    },
    {
        "id": "RL04",
        "name": "Patliputra",
        "code": "PTLP",
        "line": "red",
        "order": 4,
        "latitude": 25.6102,
        "longitude": 85.1034,
        "operational": False,
        "interchange": False,
        "amenities": ["parking", "atm", "toilet", "lift"],
        "nearby_places": ["Patliputra Colony", "Buddha Colony"]
    },
    {
        "id": "RL05",
        "name": "Rukanpura",
        "code": "RKNP",
        "line": "red",
        "order": 5,
        "latitude": 25.6003,
        "longitude": 85.1178,
        "operational": False,
        "interchange": False,
        "amenities": ["atm", "toilet", "lift"],
        "nearby_places": ["Rukanpura", "Sri Krishna Puri"]
    },
    {
        "id": "RL06",
        "name": "Raja Bazar",
        "code": "RJBZ",
        "line": "red",
        "order": 6,
        "latitude": 25.6034,
        "longitude": 85.1289,
        "operational": False,
        "interchange": False,
        "amenities": ["parking", "atm", "toilet", "lift"],
        "nearby_places": ["Raja Bazar Market", "Commercial Hub"]
    },
    {
        "id": "RL07",
        "name": "Patna Zoo",
        "code": "PZOO",
        "line": "red",
        "order": 7,
        "latitude": 25.6076,
        "longitude": 85.1323,
        "operational": False,
        "interchange": False,
        "amenities": ["parking", "toilet", "lift"],
        "nearby_places": ["Sanjay Gandhi Biological Park", "Buddha Smriti Park"]
    },
    {
        "id": "RL08",
        "name": "Vikas Bhawan",
        "code": "VKBH",
        "line": "red",
        "order": 8,
        "latitude": 25.6098,
        "longitude": 85.1345,
        "operational": False,
        "interchange": False,
        "amenities": ["atm", "toilet", "lift"],
        "nearby_places": ["Vikas Bhawan", "Government Offices"]
    },
    {
        "id": "RL09",
        "name": "Vidyut Bhawan",
        "code": "VDBH",
        "line": "red",
        "order": 9,
        "latitude": 25.6112,
        "longitude": 85.1367,
        "operational": False,
        "interchange": False,
        "amenities": ["toilet", "lift"],
        "nearby_places": ["Electricity Board Office", "Fraser Road"]
    },
    {
        "id": "RL10",
        "name": "Patna Junction",
        "code": "PTNJ",
        "line": "red",
        "order": 10,
        "latitude": 25.6093,
        "longitude": 85.1376,
        "operational": False,
        "interchange": True,
        "amenities": ["parking", "atm", "toilet", "lift", "escalator", "food_court"],
        "nearby_places": ["Patna Junction Railway Station", "Fraser Road"]
    },
    {
        "id": "RL11",
        "name": "Mithapur",
        "code": "MTHP",
        "line": "red",
        "order": 11,
        "latitude": 25.6189,
        "longitude": 85.1623,
        "operational": False,
        "interchange": False,
        "amenities": ["atm", "toilet", "lift"],
        "nearby_places": ["Mithapur Bus Stand", "East Boring Canal Road"]
    },
    {
        "id": "RL12",
        "name": "Ramkrishna Nagar",
        "code": "RKNR",
        "line": "red",
        "order": 12,
        "latitude": 25.6312,
        "longitude": 85.1789,
        "operational": False,
        "interchange": False,
        "amenities": ["parking", "toilet", "lift"],
        "nearby_places": ["Ramkrishna Nagar", "East Patna"]
    },
    {
        "id": "RL13",
        "name": "Jaganpura",
        "code": "JGNP",
        "line": "red",
        "order": 13,
        "latitude": 25.6434,
        "longitude": 85.1956,
        "operational": False,
        "interchange": False,
        "amenities": ["atm", "toilet", "lift"],
        "nearby_places": ["Jaganpura", "Patna Airport Road"]
    },
    {
        "id": "RL14",
        "name": "Khemnichak",
        "code": "KHMN",
        "line": "red",
        "order": 14,
        "latitude": 25.6525,
        "longitude": 85.2002,
        "operational": False,
        "interchange": True,
        "amenities": ["parking", "atm", "toilet", "lift"],
        "nearby_places": ["Khemnichak", "Patna Airport"]
    }
]

ALL_STATIONS = BLUE_LINE_STATIONS + RED_LINE_STATIONS

# ==================== HELPER FUNCTIONS ====================

def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance between two coordinates using Haversine formula"""
    R = 6371  # Earth radius in kilometers
    
    lat1_rad = math.radians(lat1)
    lat2_rad = math.radians(lat2)
    delta_lat = math.radians(lat2 - lat1)
    delta_lon = math.radians(lon2 - lon1)
    
    a = math.sin(delta_lat/2)**2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(delta_lon/2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    
    return R * c

def calculate_fare(distance_km: float, user_type: str = "normal") -> Dict:
    """Calculate fare based on distance and user type"""
    # Base fare logic: ₹15 minimum, ₹30 maximum for 3+ stations
    if distance_km <= 2:
        base_fare = 15
    elif distance_km <= 5:
        base_fare = 20
    elif distance_km <= 10:
        base_fare = 25
    else:
        base_fare = 30
    
    # Apply discount for different user types
    if user_type == "student":
        base_fare = int(base_fare * 0.8)  # 20% discount
    elif user_type == "smart_card":
        base_fare = int(base_fare * 0.9)  # 10% discount
    
    tax = int(base_fare * 0.05)  # 5% tax
    total = base_fare + tax
    
    return {
        "base_fare": base_fare,
        "tax": tax,
        "total": total
    }

def find_station_by_id(station_id: str) -> Optional[Dict]:
    """Find station by ID"""
    for station in ALL_STATIONS:
        if station["id"] == station_id:
            return station
    return None

def calculate_route(source_id: str, destination_id: str) -> Dict:
    """Calculate route between two stations"""
    source = find_station_by_id(source_id)
    destination = find_station_by_id(destination_id)
    
    if not source or not destination:
        raise HTTPException(status_code=404, detail="Station not found")
    
    # Same station check
    if source_id == destination_id:
        raise HTTPException(status_code=400, detail="Source and destination cannot be same")
    
    stations_on_route = []
    interchanges = []
    total_distance = 0
    instructions = []
    
    # Check if same line
    if source["line"] == destination["line"]:
        # Same line - direct route
        line = source["line"]
        line_stations = [s for s in ALL_STATIONS if s["line"] == line]
        line_stations.sort(key=lambda x: x["order"])
        
        source_order = source["order"]
        dest_order = destination["order"]
        
        if source_order < dest_order:
            stations_on_route = [s for s in line_stations if source_order <= s["order"] <= dest_order]
            instructions.append(f"Board {line.title()} Line metro at {source['name']}")
            instructions.append(f"Travel towards {destination['name']}")
        else:
            stations_on_route = [s for s in line_stations if dest_order <= s["order"] <= source_order]
            stations_on_route.reverse()
            instructions.append(f"Board {line.title()} Line metro at {source['name']}")
            instructions.append(f"Travel towards {destination['name']}")
        
        instructions.append(f"Alight at {destination['name']}")
        
    else:
        # Different lines - need interchange
        # Find common interchange station (Patna Junction or Khemnichak)
        interchange_stations = [s for s in ALL_STATIONS if s["interchange"] and s["name"] in ["Patna Junction", "Khemnichak"]]
        
        # Choose the interchange that's on both lines
        interchange = None
        for ic in interchange_stations:
            # Check if this interchange exists on both source and destination lines
            on_source_line = any(s["name"] == ic["name"] and s["line"] == source["line"] for s in ALL_STATIONS)
            on_dest_line = any(s["name"] == ic["name"] and s["line"] == destination["line"] for s in ALL_STATIONS)
            if on_source_line and on_dest_line:
                interchange = ic
                break
        
        if not interchange:
            # Use Patna Junction as default interchange
            interchange = next((s for s in ALL_STATIONS if s["name"] == "Patna Junction" and s["line"] == source["line"]), None)
        
        # Route from source to interchange
        source_line_stations = [s for s in ALL_STATIONS if s["line"] == source["line"]]
        source_line_stations.sort(key=lambda x: x["order"])
        
        interchange_on_source_line = next((s for s in source_line_stations if s["name"] == interchange["name"]), None)
        
        if source["order"] < interchange_on_source_line["order"]:
            part1 = [s for s in source_line_stations if source["order"] <= s["order"] <= interchange_on_source_line["order"]]
        else:
            part1 = [s for s in source_line_stations if interchange_on_source_line["order"] <= s["order"] <= source["order"]]
            part1.reverse()
        
        instructions.append(f"Board {source['line'].title()} Line metro at {source['name']}")
        instructions.append(f"Travel towards {interchange['name']}")
        instructions.append(f"Alight at {interchange['name']} for interchange")
        
        # Route from interchange to destination
        dest_line_stations = [s for s in ALL_STATIONS if s["line"] == destination["line"]]
        dest_line_stations.sort(key=lambda x: x["order"])
        
        interchange_on_dest_line = next((s for s in dest_line_stations if s["name"] == interchange["name"]), None)
        
        if interchange_on_dest_line["order"] < destination["order"]:
            part2 = [s for s in dest_line_stations if interchange_on_dest_line["order"] <= s["order"] <= destination["order"]]
        else:
            part2 = [s for s in dest_line_stations if destination["order"] <= s["order"] <= interchange_on_dest_line["order"]]
            part2.reverse()
        
        # Remove duplicate interchange station
        part2 = part2[1:] if part2 else []
        
        stations_on_route = part1 + part2
        
        instructions.append(f"Board {destination['line'].title()} Line metro at {interchange['name']}")
        instructions.append(f"Travel towards {destination['name']}")
        instructions.append(f"Alight at {destination['name']}")
        
        interchanges.append({
            "station": interchange["name"],
            "from_line": source["line"],
            "to_line": destination["line"]
        })
    
    # Calculate total distance
    for i in range(len(stations_on_route) - 1):
        s1 = stations_on_route[i]
        s2 = stations_on_route[i + 1]
        total_distance += calculate_distance(s1["latitude"], s1["longitude"], s2["latitude"], s2["longitude"])
    
    # Calculate travel time (assuming 3 min per station + 5 min per interchange)
    num_stations = len(stations_on_route)
    travel_time = (num_stations - 1) * 3 + len(interchanges) * 5
    
    fare_info = calculate_fare(total_distance)
    
    return {
        "source": source,
        "destination": destination,
        "stations": stations_on_route,
        "distance_km": round(total_distance, 2),
        "travel_time_minutes": travel_time,
        "fare": fare_info["total"],
        "interchanges": interchanges,
        "instructions": instructions
    }

# ==================== API ENDPOINTS ====================

@api_router.get("/")
async def root():
    return {"message": "Patna Metro API", "version": "1.0"}

@api_router.get("/stations", response_model=List[Station])
async def get_all_stations():
    """Get all metro stations"""
    return [Station(**station) for station in ALL_STATIONS]

@api_router.get("/stations/{station_id}", response_model=Station)
async def get_station(station_id: str):
    """Get specific station details"""
    station = find_station_by_id(station_id)
    if not station:
        raise HTTPException(status_code=404, detail="Station not found")
    return Station(**station)

@api_router.get("/stations/line/{line}", response_model=List[Station])
async def get_stations_by_line(line: str):
    """Get stations by line (blue or red)"""
    stations = [s for s in ALL_STATIONS if s["line"] == line.lower()]
    if not stations:
        raise HTTPException(status_code=404, detail="Line not found")
    stations.sort(key=lambda x: x["order"])
    return [Station(**station) for station in stations]

@api_router.post("/route", response_model=RouteResponse)
async def get_route(request: RouteRequest):
    """Calculate route between two stations"""
    try:
        route = calculate_route(request.source_id, request.destination_id)
        return RouteResponse(**route)
    except HTTPException as e:
        raise e
    except Exception as e:
        logging.error(f"Error calculating route: {str(e)}")
        raise HTTPException(status_code=500, detail="Error calculating route")

@api_router.post("/fare", response_model=FareResponse)
async def calculate_fare_endpoint(request: FareRequest):
    """Calculate fare between two stations"""
    source = find_station_by_id(request.source_id)
    destination = find_station_by_id(request.destination_id)
    
    if not source or not destination:
        raise HTTPException(status_code=404, detail="Station not found")
    
    distance = calculate_distance(
        source["latitude"], source["longitude"],
        destination["latitude"], destination["longitude"]
    )
    
    fare_info = calculate_fare(distance, request.user_type)
    
    return FareResponse(
        base_fare=fare_info["base_fare"],
        tax=fare_info["tax"],
        total=fare_info["total"],
        distance_km=round(distance, 2),
        user_type=request.user_type
    )

@api_router.post("/nearby")
async def get_nearby_stations(request: NearbyRequest):
    """Get nearby stations based on GPS coordinates"""
    stations_with_distance = []
    
    for station in ALL_STATIONS:
        distance = calculate_distance(
            request.latitude, request.longitude,
            station["latitude"], station["longitude"]
        )
        stations_with_distance.append({
            **station,
            "distance_km": round(distance, 2)
        })
    
    # Sort by distance
    stations_with_distance.sort(key=lambda x: x["distance_km"])
    
    # Return only the requested limit
    return stations_with_distance[:request.limit]

@api_router.get("/timings")
async def get_metro_timings():
    """Get metro operating timings"""
    return {
        "operating_hours": {
            "start": "08:00 AM",
            "end": "10:00 PM"
        },
        "frequency": "Every 20 minutes",
        "days": "Daily (All days of the week)"
    }

@api_router.get("/emergency")
async def get_emergency_contacts():
    """Get emergency contact numbers"""
    return {
        "metro_helpline": "1800-123-4567",
        "metro_security": "0612-2234567",
        "police": "100",
        "ambulance": "102",
        "fire": "101",
        "lost_and_found": "0612-2234568"
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
