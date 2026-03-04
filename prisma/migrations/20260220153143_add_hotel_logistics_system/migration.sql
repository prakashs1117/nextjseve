-- CreateTable
CREATE TABLE "Hotel" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT,
    "country" TEXT NOT NULL DEFAULT 'USA',
    "checkInDate" TIMESTAMP(3),
    "checkOutDate" TIMESTAMP(3),
    "contactEmail" TEXT,
    "contactPhone" TEXT,
    "imageUrl" TEXT,
    "description" TEXT,
    "amenities" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Hotel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HotelAssignment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "roomNumber" TEXT,
    "checkInDate" TIMESTAMP(3) NOT NULL,
    "checkOutDate" TIMESTAMP(3) NOT NULL,
    "specialRequests" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HotelAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TravelInfo" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "arrivalDateTime" TIMESTAMP(3),
    "arrivalFlight" TEXT,
    "departureDateTime" TIMESTAMP(3),
    "departureFlight" TEXT,
    "transportMode" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TravelInfo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Hotel_city_idx" ON "Hotel"("city");

-- CreateIndex
CREATE INDEX "HotelAssignment_userId_idx" ON "HotelAssignment"("userId");

-- CreateIndex
CREATE INDEX "HotelAssignment_eventId_idx" ON "HotelAssignment"("eventId");

-- CreateIndex
CREATE INDEX "HotelAssignment_hotelId_idx" ON "HotelAssignment"("hotelId");

-- CreateIndex
CREATE UNIQUE INDEX "HotelAssignment_userId_eventId_key" ON "HotelAssignment"("userId", "eventId");

-- CreateIndex
CREATE INDEX "TravelInfo_userId_idx" ON "TravelInfo"("userId");

-- CreateIndex
CREATE INDEX "TravelInfo_eventId_idx" ON "TravelInfo"("eventId");

-- CreateIndex
CREATE UNIQUE INDEX "TravelInfo_userId_eventId_key" ON "TravelInfo"("userId", "eventId");

-- AddForeignKey
ALTER TABLE "HotelAssignment" ADD CONSTRAINT "HotelAssignment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HotelAssignment" ADD CONSTRAINT "HotelAssignment_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HotelAssignment" ADD CONSTRAINT "HotelAssignment_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TravelInfo" ADD CONSTRAINT "TravelInfo_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TravelInfo" ADD CONSTRAINT "TravelInfo_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;
