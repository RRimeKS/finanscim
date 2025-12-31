FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS base
WORKDIR /app
EXPOSE 8080

FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY ["src/Finanscim.API/Finanscim.API.csproj", "src/Finanscim.API/"]
COPY ["src/Finanscim.Application/Finanscim.Application.csproj", "src/Finanscim.Application/"]
COPY ["src/Finanscim.Domain/Finanscim.Domain.csproj", "src/Finanscim.Domain/"]
COPY ["src/Finanscim.Infrastructure/Finanscim.Infrastructure.csproj", "src/Finanscim.Infrastructure/"]
RUN dotnet restore "src/Finanscim.API/Finanscim.API.csproj"
COPY . .
WORKDIR "/src/src/Finanscim.API"
RUN dotnet build "Finanscim.API.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "Finanscim.API.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "Finanscim.API.dll"]
