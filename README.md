# Finanscım - Kişisel Finans Takip Uygulaması

<div align="center">

![.NET](https://img.shields.io/badge/.NET-8.0-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)

**Gelir ve giderlerinizi kolayca takip edin, bütçe oluşturun ve finansal hedeflerinize ulaşın.**

[Özellikler](#özellikler) • [Kurulum](#kurulum) • [Kullanım](#kullanım) • [API](#api-endpoints) • [Mimari](#mimari)

</div>

---

## Özellikler

- **Kullanıcı Yönetimi** - Kayıt, giriş ve JWT tabanlı kimlik doğrulama
- **İşlem Takibi** - Gelir ve gider işlemlerini kaydetme ve listeleme
- **Kategori Yönetimi** - Özelleştirilebilir gelir/gider kategorileri
- **Bütçe Planlama** - Aylık kategori bazlı bütçe belirleme ve takip
- **Gösterge Paneli** - Finansal durumun grafiklerle görselleştirilmesi
- **Raporlama** - Aylık gelir/gider raporları
- **Koyu/Açık Tema** - Kullanıcı tercihine göre tema desteği
- **Responsive Tasarım** - Mobil ve masaüstü uyumlu arayüz

## Ekran Görüntüleri

<div align="center">

### Gösterge Paneli
![Dashboard](screenshots/dashboard.png)

### İşlemler
![Transactions](screenshots/transactions.png)

### Kategoriler
![Categories](screenshots/categories.png)

### Bütçeler
![Budgets](screenshots/budgets.png)

</div>

## Teknoloji Yığını

### Backend
| Teknoloji | Açıklama |
|-----------|----------|
| **.NET 8** | Ana framework |
| **Clean Architecture** | Katmanlı mimari yapısı |
| **CQRS + MediatR** | Command/Query ayrımı |
| **Entity Framework Core** | ORM ve veritabanı işlemleri |
| **MySQL 8.0** | İlişkisel veritabanı |
| **RabbitMQ + MassTransit** | Mesaj kuyruğu ve event-driven mimari |
| **JWT** | Token tabanlı kimlik doğrulama |
| **FluentValidation** | Input doğrulama |
| **Swagger/OpenAPI** | API dokümantasyonu |

### Frontend
| Teknoloji | Açıklama |
|-----------|----------|
| **React 19** | UI kütüphanesi |
| **TypeScript** | Tip güvenliği |
| **Vite** | Build tool |
| **Redux Toolkit** | State management |
| **RTK Query** | API state ve caching |
| **TailwindCSS 4** | Utility-first CSS |
| **Recharts** | Grafik kütüphanesi |
| **Lucide React** | İkon seti |

### Altyapı
| Teknoloji | Açıklama |
|-----------|----------|
| **Docker** | Konteynerizasyon |
| **Docker Compose** | Multi-container orchestration |
| **RabbitMQ** | Message broker |
| **MailHog** | E-posta test sunucusu |

## Kurulum

### Gereksinimler

- Docker ve Docker Compose
- Node.js 20+ (yerel geliştirme için)
- .NET SDK 8.0+ (yerel geliştirme için)

### Docker ile Hızlı Başlangıç

```bash
# Repoyu klonlayın
git clone https://github.com/kullaniciadi/finanscim.git
cd finanscim

# Tüm servisleri başlatın
docker-compose up -d

# Servislere erişim:
# Frontend: http://localhost:3000
# API: http://localhost:5000/swagger
# RabbitMQ Yönetim Paneli: http://localhost:15672 (guest/guest)
# MailHog: http://localhost:8025
```

### Yerel Geliştirme

#### Backend
```bash
# Projeyi derleyin
dotnet build

# API'yi çalıştırın
dotnet run --project src/Finanscim.API

# Veya watch modunda
dotnet watch run --project src/Finanscim.API
```

#### Frontend
```bash
cd finanscim-web

# Bağımlılıkları yükleyin
npm install

# Geliştirme sunucusunu başlatın
npm run dev

# Production build
npm run build
```

#### Veritabanı Migration'ları
```bash
# Yeni migration oluşturma
dotnet ef migrations add MigrationAdi \
  --project src/Finanscim.Infrastructure \
  --startup-project src/Finanscim.API

# Veritabanını güncelleme
dotnet ef database update \
  --project src/Finanscim.Infrastructure \
  --startup-project src/Finanscim.API
```

## Proje Yapısı

```
finanscim/
├── src/
│   ├── Finanscim.Domain/           # Domain katmanı
│   │   ├── Entities/               # Entity sınıfları
│   │   ├── Enums/                  # Enumlar
│   │   └── Events/                 # Domain eventleri
│   │
│   ├── Finanscim.Application/      # Application katmanı
│   │   ├── Commands/               # CQRS commands
│   │   ├── Queries/                # CQRS queries
│   │   ├── DTOs/                   # Data transfer objects
│   │   ├── Interfaces/             # Servis arayüzleri
│   │   └── Validators/             # FluentValidation kuralları
│   │
│   ├── Finanscim.Infrastructure/   # Infrastructure katmanı
│   │   ├── Data/                   # EF Core DbContext
│   │   ├── Consumers/              # RabbitMQ consumers
│   │   ├── Services/               # Servis implementasyonları
│   │   └── Migrations/             # EF Core migrations
│   │
│   └── Finanscim.API/              # API katmanı
│       ├── Controllers/            # API controllers
│       ├── Middleware/             # Custom middleware
│       └── Extensions/             # DI extensions
│
├── finanscim-web/                  # React Frontend
│   ├── src/
│   │   ├── app/                    # Redux store
│   │   ├── components/             # UI bileşenleri
│   │   ├── features/               # Feature modülleri
│   │   ├── layouts/                # Layout bileşenleri
│   │   ├── pages/                  # Sayfa bileşenleri
│   │   ├── types/                  # TypeScript tipleri
│   │   └── lib/                    # Yardımcı fonksiyonlar
│   └── ...
│
├── tests/                          # Test projeleri
├── docker-compose.yml              # Docker compose yapılandırması
└── README.md
```

## API Endpoints

### Kimlik Doğrulama
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| `POST` | `/api/auth/register` | Yeni kullanıcı kaydı |
| `POST` | `/api/auth/login` | Kullanıcı girişi |
| `POST` | `/api/auth/refresh` | Token yenileme |
| `GET` | `/api/auth/me` | Mevcut kullanıcı bilgisi |

### Kategoriler
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| `GET` | `/api/categories` | Tüm kategorileri listele |
| `GET` | `/api/categories?type=1` | Türe göre filtrele (1=Gelir, 2=Gider) |
| `POST` | `/api/categories` | Yeni kategori oluştur |
| `DELETE` | `/api/categories/{id}` | Kategori sil |

### İşlemler
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| `GET` | `/api/transactions` | İşlemleri listele (sayfalı) |
| `POST` | `/api/transactions` | Yeni işlem oluştur |
| `DELETE` | `/api/transactions/{id}` | İşlem sil |

### Bütçeler
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| `GET` | `/api/budgets?month=1&year=2025` | Aylık bütçeleri getir |
| `POST` | `/api/budgets` | Bütçe belirle/güncelle |

### Dashboard & Raporlar
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| `GET` | `/api/dashboard` | Dashboard özet verileri |
| `GET` | `/api/reports/monthly` | Aylık rapor |

## Mimari

### Clean Architecture

```
┌─────────────────────────────────────────────────────────┐
│                        API Layer                        │
│                    (Controllers, DTOs)                  │
├─────────────────────────────────────────────────────────┤
│                   Application Layer                     │
│              (Commands, Queries, Services)              │
├─────────────────────────────────────────────────────────┤
│                   Infrastructure Layer                  │
│           (EF Core, RabbitMQ, External Services)        │
├─────────────────────────────────────────────────────────┤
│                     Domain Layer                        │
│                (Entities, Value Objects)                │
└─────────────────────────────────────────────────────────┘
```

### CQRS Pattern

```
┌──────────┐         ┌──────────────┐         ┌──────────┐
│  Client  │ ──────► │   MediatR    │ ──────► │  Handler │
└──────────┘         └──────────────┘         └──────────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
         Commands      Queries     Notifications
```

## Ortam Değişkenleri

### Backend (appsettings.json)
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=finanscim;User=root;Password=..."
  },
  "Jwt": {
    "Key": "your-secret-key",
    "Issuer": "finanscim",
    "Audience": "finanscim-users",
    "ExpiryMinutes": 60
  },
  "RabbitMQ": {
    "Host": "localhost",
    "Username": "guest",
    "Password": "guest"
  },
  "Email": {
    "SmtpHost": "localhost",
    "SmtpPort": 1025
  }
}
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## Katkıda Bulunma

1. Bu repoyu fork edin
2. Feature branch oluşturun (`git checkout -b feature/yeni-ozellik`)
3. Değişikliklerinizi commit edin (`git commit -m 'Yeni özellik eklendi'`)
4. Branch'inizi push edin (`git push origin feature/yeni-ozellik`)
5. Pull Request açın

---

<div align="center">

**[Yukarı Çık](#finanscım---kişisel-finans-takip-uygulaması)**

</div>
