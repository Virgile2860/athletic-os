#!/usr/bin/env python3
"""
Générateur dynamique des 26 semaines de préparation (S-25 -> S-0 : Cannes International Triathlon L, 25 Avr 2027).
Source de vérité unique partagée entre le rendu Python SSR et le JavaScript client (sérialisée en JSON propre).
Fusionne automatiquement les entraînements planifiés sur Garmin Connect Calendar.
"""
from datetime import date, datetime, timedelta

START_MONDAY = date(2026, 10, 26)  # Semaine 1 = S-25
RACE_DATE = date(2027, 4, 25)      # Dimanche de Semaine 26 = S-0
TOTAL_WEEKS = 26

DAY_NAMES_FR = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"]
MONTH_SHORT_FR = ["", "Jan", "Fév", "Mars", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"]


def fmt_short_date(d: date) -> str:
    return f"{d.day} {MONTH_SHORT_FR[d.month]}"


def get_current_week_num(today_d: date = None) -> int:
    if today_d is None:
        today_d = datetime.now().date()
    delta_days = (today_d - START_MONDAY).days
    if delta_days < 0:
        return 1
    w = (delta_days // 7) + 1
    return max(1, min(TOTAL_WEEKS, w))


def get_countdown_code(week_num: int) -> str:
    rem = TOTAL_WEEKS - week_num
    return "S-0" if rem <= 0 else f"S-{rem}"


def _build_historical_and_current_weeks():
    """Semaines 1 à 7 (S-25 à S-19) avec historique fidèle."""
    return {
        1: {
            "code": "S-25",
            "badge": "Semaine S-25 • Phase fondation",
            "short_sub": "Semaine S-25 • Fondation",
            "title": "Semaine S-25 (26 Oct - 1 Nov 2026) : Phase Fondation & Premier Contact Aquatique",
            "desc": "Lancement du bloc fondation Triathlon L et régate du Grand Prix Dorigny.",
            "days": [
                {"dayName": "Lundi", "date": "26 Oct", "fullDate": "2026-10-26", "type": "done", "icon": "rest", "title": "Repos complet & Régénération", "detail": "Récupération musculaire passive, hydratation", "badge": "Fait", "volume": "Repos", "cues": "Récupération passive"},
                {"dayName": "Mardi", "date": "27 Oct", "fullDate": "2026-10-27", "type": "done", "icon": "🧘", "title": "Repos", "detail": "Sommeil réparateur, VFC 82 ms équilibré", "badge": "Fait ✓", "volume": "Repos", "cues": "Sommeil réparateur"},
                {"dayName": "Mercredi", "date": "28 Oct", "fullDate": "2026-10-28", "type": "done", "icon": "🧘", "title": "Repos", "detail": "Zéro impact ostéo-articulaire, courbatures résorbées", "badge": "Fait ✓", "volume": "Repos", "cues": "Zéro impact ostéo-articulaire"},
                {"dayName": "Jeudi", "date": "29 Oct", "fullDate": "2026-10-29", "type": "done", "icon": "🏊‍♂️", "title": "Natation : 3 000 m validés !", "detail": "Séance Garmin validée : 3.0 km (120 longueurs) en 1h02 • FC moy 124 bpm • SWOLF 42", "badge": "Validé ✓ (3 000 m)", "volume": "3 000 m", "cues": "Glisse & amplitude", "warmup": "300 m souple crawl/dos", "mainSet": "Séries régulières Z2 pure", "cooldown": "300 m souple dos"},
                {"dayName": "Vendredi", "date": "30 Oct", "fullDate": "2026-10-30", "type": "done", "icon": "🏊‍♂️", "title": "Natation bassin 50m (avec Paul)", "detail": "Séance Garmin : 3.15 km en 52.8 min • FC moy 146 bpm • Bloc continu ~1000m", "badge": "Validé ✓ (3.15 km)", "volume": "3.15 km", "cues": "Horizontalité & relâchement cervical", "warmup": "100 m souple", "mainSet": "Séries régulières crawl dont bloc continu 1000m", "cooldown": "Sortie progressive"},
                {"dayName": "Samedi", "date": "31 Oct", "fullDate": "2026-10-31", "type": "done", "icon": "🚴‍♂️", "title": "Sortie VTT sur route : 1h15 Z2", "detail": "Séance Garmin validée : 23.05 km en 1h15 • FC moy 124 bpm • Maintien strict Zone 2 réussi !", "badge": "Validé ✓ (23.05 km)", "volume": "23.05 km (1h15)", "cues": "Moulinage fluide > 85 rpm • Z2 stricte", "warmup": "15 min mise en route", "mainSet": "45 min Zone 2 bord du lac", "cooldown": "15 min retour souple"},
                {"dayName": "Dimanche", "date": "1 Nov", "fullDate": "2026-11-01", "type": "done", "icon": "⛵", "title": "Grand Prix Dorigny • Régate Voile", "detail": "Séance Garmin validée : 3.54 km en 27 min • FC moy 93 bpm • Régate voile sur le Léman", "badge": "Validé ✓ (3.54 km)", "volume": "3.54 km", "cues": "Tactique voile & concentration"},
            ],
        },
        2: {
            "code": "S-24",
            "badge": "Semaine S-24 • Volume : 4h30",
            "short_sub": "Semaine S-24 • Reprise & Brick",
            "title": "Semaine S-24 (2 Nov - 8 Nov 2026) : Reprise CàP Z2, Natation 2x & Brick Vélo-CàP",
            "desc": "Validation du rythme natation 2x/semaine, reprise course à pied douce et première transition vélo-CàP.",
            "days": [
                {"dayName": "Lundi", "date": "2 Nov", "fullDate": "2026-11-02", "type": "done", "icon": "🏊‍♂️", "title": "Natation : 1 350 m validés !", "detail": "1.35 km en 36.7 min • FC moy 130 bpm • 4x100m + 300m Pull-buoy", "badge": "Validé ✓ (1.35 km)", "volume": "1 350 m", "cues": "Battement 2 temps stabilisateur"},
                {"dayName": "Mardi", "date": "3 Nov", "fullDate": "2026-11-03", "type": "rest", "icon": "🧘", "title": "Repos complet & cours EPFL", "detail": "Assimilation natation, hydratation & sommeil", "badge": "Repos / EPFL", "volume": "Repos", "cues": "Mobilité épaules"},
                {"dayName": "Mercredi", "date": "4 Nov", "fullDate": "2026-11-04", "type": "swim", "icon": "🏊‍♂️", "title": "Natation : 1 400 m (Glisse & 2-beat kick)", "detail": "Amplitude, travail d'appuis fermes et battement 2 temps relâché", "badge": "Prévu", "volume": "1 400 m", "cues": "Coude haut & grand étirement devant"},
                {"dayName": "Jeudi", "date": "5 Nov", "fullDate": "2026-11-05", "type": "run", "icon": "run", "title": "Course à pied : 35 min Z2", "detail": "Reprise fondamentale tout en douceur", "badge": "Prévu", "volume": "35 min", "cues": "Zone 2 souple bord du lac"},
                {"dayName": "Vendredi", "date": "6 Nov", "fullDate": "2026-11-06", "type": "swim", "icon": "🏊‍♂️", "title": "Natation : 1 400 m (Glisse & Récupération)", "detail": "300m échauffement + 6x100m pull-buoy amplitude + éducatifs", "badge": "Prévu", "volume": "1 400 m", "cues": "Focus pull-buoy sans forcer sur les jambes"},
                {"dayName": "Samedi", "date": "7 Nov", "fullDate": "2026-11-07", "type": "bike", "icon": "🚴‍♂️", "title": "Enchaînement Triathlon (Brick) : Vélo + CàP", "detail": "Vélo 1h15-1h30 Z2 + Transition T2 immédiate -> CàP souple", "badge": "Brick", "volume": "1h30 vélo + CàP", "cues": "Transition T2 express & foulée souple"},
                {"dayName": "Dimanche", "date": "8 Nov", "fullDate": "2026-11-08", "type": "rest", "icon": "🧘", "title": "Récupération & Bilan Semaine", "detail": "Repos complet ou balade souple", "badge": "Récupération", "volume": "Repos", "cues": "Hydratation & récupération musculaire"},
            ],
        },
        3: {
            "code": "S-23",
            "badge": "Semaine S-23 • Volume : 5h30",
            "short_sub": "Semaine S-23 • Vélo & Endurance",
            "title": "Semaine S-23 (9 Nov - 15 Nov 2026) : Introduction Vélo Roulant & Endurance",
            "desc": "Installation des 3 disciplines hebdomadaires.",
            "days": [
                {"dayName": "Lundi", "date": "9 Nov", "fullDate": "2026-11-09", "type": "swim", "icon": "🏊‍♂️", "title": "Natation : 1 500 m (Récupération Active)", "detail": "Décrassage & travail de glisse au pull-buoy", "badge": "Prévu", "volume": "1 500 m", "cues": "Amplitude de bras"},
                {"dayName": "Mardi", "date": "10 Nov", "fullDate": "2026-11-10", "type": "rest", "icon": "🎓", "title": "Repos & Cours EPFL", "detail": "Assimilation & sommeil", "badge": "Repos", "volume": "Repos", "cues": "Récupération passive"},
                {"dayName": "Mercredi", "date": "11 Nov", "fullDate": "2026-11-11", "type": "run", "icon": "🏃‍♂️", "title": "Course à pied : 45 min Z2", "detail": "Bord du lac Lausanne • Endurance fondamentale", "badge": "Prévu", "volume": "45 min", "cues": "Aisance respiratoire complète"},
                {"dayName": "Jeudi", "date": "12 Nov", "fullDate": "2026-11-12", "type": "swim", "icon": "🏊‍♂️", "title": "Natation : 2 000 m (Tempo & Glisse)", "detail": "4x100m pull-buoy + 5x200m réguliers", "badge": "Prévu", "volume": "2 000 m", "cues": "Séries régulières"},
                {"dayName": "Vendredi", "date": "13 Nov", "fullDate": "2026-11-13", "type": "rest", "icon": "🎓", "title": "Repos & Cours EPFL", "detail": "Assimilation avant week-end", "badge": "Repos", "volume": "Repos", "cues": "Récupération"},
                {"dayName": "Samedi", "date": "14 Nov", "fullDate": "2026-11-14", "type": "bike", "icon": "🚴‍♂️", "title": "Vélo endurance : 2h00–2h30", "detail": "D+ modéré 400m Lavaux", "badge": "Prévu", "volume": "2h00–2h30", "cues": "Vélocité 85-90 rpm"},
                {"dayName": "Dimanche", "date": "15 Nov", "fullDate": "2026-11-15", "type": "run", "icon": "🏃‍♂️", "title": "Footing souple : 30–40 min", "detail": "Endurance douce selon week-end", "badge": "Prévu", "volume": "35 min", "cues": "Trottinement souple"},
            ],
        },
        4: {
            "code": "S-22",
            "badge": "Semaine S-22 • Assimilation & Century 100k",
            "short_sub": "Semaine S-22 • Century 100k",
            "title": "Semaine S-22 (16 Nov - 22 Nov 2026) : Prise en main Venge, Record 5k & Century 100 km",
            "desc": "Validation des 100 km sur le Specialized Venge et 3 séances natation.",
            "days": [
                {"dayName": "Lundi", "date": "16 Nov", "fullDate": "2026-11-16", "type": "swim", "icon": "🏊‍♂️", "title": "Natation : 1 650 m", "detail": "Focus respiration gauche & amplitude pull-buoy", "badge": "Validé ✓", "volume": "1 650 m", "cues": "Focus respiration gauche"},
                {"dayName": "Mardi", "date": "17 Nov", "fullDate": "2026-11-17", "type": "swim", "icon": "🏊‍♂️", "title": "Natation : 2 000 m (Bassin 50m)", "detail": "55.6 min • Allure 2'31/100m • FC moy 129 bpm", "badge": "Validé ✓", "volume": "2 000 m", "cues": "Endurance bassin 50m"},
                {"dayName": "Mercredi", "date": "18 Nov", "fullDate": "2026-11-18", "type": "rest", "icon": "🧘", "title": "Repos & Réglages Cales Venge", "detail": "Montage cales Look + automatisme clip/déclip", "badge": "Repos", "volume": "Repos", "cues": "Régénération"},
                {"dayName": "Jeudi", "date": "19 Nov", "fullDate": "2026-11-19", "type": "bike", "icon": "🚴‍♂️", "title": "Venge 51 km + Record 5k CàP (3'52/km)", "detail": "Vélo 51.5 km + CàP 6.28 km @ 3'52/km", "badge": "Validé ✓", "volume": "51k + 6.3k", "cues": "Première sortie Venge + PR 5k"},
                {"dayName": "Vendredi", "date": "20 Nov", "fullDate": "2026-11-20", "type": "swim", "icon": "🏊‍♂️", "title": "Natation matinale : 1 800 m", "detail": "Récupération active avant TP EPFL", "badge": "Validé ✓", "volume": "1 800 m", "cues": "Glisse & décharge mollets"},
                {"dayName": "Samedi", "date": "21 Nov", "fullDate": "2026-11-21", "type": "bike", "icon": "🚴‍♂️", "title": "Sortie 100 km (Le Century Venge)", "detail": "100.49 km en 3h45 (26.8 km/h) • Test prolongateurs", "badge": "Validé ✓", "volume": "100.5 km", "cues": "Nutrition régulière & position aéro"},
                {"dayName": "Dimanche", "date": "22 Nov", "fullDate": "2026-11-22", "type": "rest", "icon": "🧘", "title": "Bilan mensuel & Récupération", "detail": "Assimilation du Century 100k", "badge": "Repos", "volume": "Repos", "cues": "Récupération complète"},
            ],
        },
        5: {
            "code": "S-21",
            "badge": "Semaine S-21 • Cycle Hivernal",
            "short_sub": "Semaine S-21 • Cycle Hiver",
            "title": "Semaine S-21 (23 Nov - 29 Nov 2026) : Récupération Post-Century & Semaine Légère EPFL",
            "desc": "2 séances natation + sortie vélo hivernale et week-end régénération.",
            "days": [
                {"dayName": "Lundi", "date": "23 Nov", "fullDate": "2026-11-23", "type": "swim", "icon": "🏊‍♂️", "title": "Natation : 2 000 m (SWOLF 47 !)", "detail": "Décrassage post-Century • 14.6 coups/25m", "badge": "Validé ✓", "volume": "2 000 m", "cues": "Amplitude & coude haut"},
                {"dayName": "Mardi", "date": "24 Nov", "fullDate": "2026-11-24", "type": "rest", "icon": "🎓", "title": "Repos & Cours EPFL", "detail": "Assimilation passive & sommeil", "badge": "Repos", "volume": "Repos", "cues": "Sommeil réparateur"},
                {"dayName": "Mercredi", "date": "25 Nov", "fullDate": "2026-11-25", "type": "swim", "icon": "🏊‍♂️", "title": "Natation Détox : 1 400 m", "detail": "7x150m Pull-Buoy • FC moy 122 bpm", "badge": "Validé ✓", "volume": "1 400 m", "cues": "Zéro intensité, glisse pure"},
                {"dayName": "Jeudi", "date": "26 Nov", "fullDate": "2026-11-26", "type": "bike", "icon": "🚴‍♂️", "title": "Sortie Vélo Hivernale : 44.5 km", "detail": "Sortie avec Paul et Maël • FC moy 134 bpm", "badge": "Validé ✓", "volume": "44.5 km", "cues": "Endurance & côtes"},
                {"dayName": "Vendredi", "date": "27 Nov", "fullDate": "2026-11-27", "type": "rest", "icon": "🎓", "title": "Repos & Projets EPFL", "detail": "Récupération & rendus EPFL", "badge": "Repos", "volume": "Repos", "cues": "Récupération"},
                {"dayName": "Samedi", "date": "28 Nov", "fullDate": "2026-11-28", "type": "rest", "icon": "🧘", "title": "Week-end off & Récupération", "detail": "Régénération nerveuse complète", "badge": "Repos", "volume": "Repos", "cues": "Déconnexion sportive"},
                {"dayName": "Dimanche", "date": "29 Nov", "fullDate": "2026-11-29", "type": "rest", "icon": "🧘", "title": "Week-end off & Projets EPFL", "detail": "Recharge Body Battery 100/100", "badge": "Repos", "volume": "Repos", "cues": "Sommeil 8h+"},
            ],
        },
        6: {
            "code": "S-20",
            "badge": "Semaine S-20 • Bloc Complet + Verbier",
            "short_sub": "Semaine S-20 • 3 Sports + Ski",
            "title": "Semaine S-20 (30 Nov - 6 Déc 2026) : Natation 4.2k, Seuil CàP, Côtes Vélo & Ouverture Verbier",
            "desc": "Grosse semaine complète sur les 3 sports conclue par l'ouverture des pistes à Verbier.",
            "days": [
                {"dayName": "Lundi", "date": "30 Nov", "fullDate": "2026-11-30", "type": "rest", "icon": "🎓", "title": "Repos & Projets EPFL", "detail": "Focus cours/projets EPFL", "badge": "Repos", "volume": "Repos", "cues": "Focus EPFL"},
                {"dayName": "Mardi", "date": "1 Déc", "fullDate": "2026-12-01", "type": "swim", "icon": "🏊‍♂️", "title": "Natation : 2 000 m (Bassin 25m)", "detail": "2x350m + 400m crawl sans PB • FC moy 122 bpm", "badge": "Validé ✓", "volume": "2 000 m", "cues": "Continuité aérobie"},
                {"dayName": "Mercredi", "date": "2 Déc", "fullDate": "2026-12-02", "type": "run", "icon": "🏃‍♂️", "title": "Course à pied : Seuil 3x5 min @ 4:00/km", "detail": "8.31 km en 46 min • TE 3.7 • Charge 205", "badge": "Validé ✓", "volume": "8.31 km", "cues": "Seuil lactique Z4"},
                {"dayName": "Jeudi", "date": "3 Déc", "fullDate": "2026-12-03", "type": "bike", "icon": "🚴‍♂️", "title": "Vélo Exploration : 32.5 km (+410 m D+)", "detail": "1h30 • Montée 5 km jusqu'à 8.3% • Charge 212", "badge": "Validé ✓", "volume": "32.5 km", "cues": "Force pure en bosse"},
                {"dayName": "Vendredi", "date": "4 Déc", "fullDate": "2026-12-04", "type": "swim", "icon": "🏊‍♂️", "title": "Natation : 2 100 m (Bassin 50m)", "detail": "5x200m PB + 4x200m crawl complet • FC moy 126 bpm", "badge": "Validé ✓", "volume": "2 100 m", "cues": "Endurance musculaire 50m"},
                {"dayName": "Samedi", "date": "5 Déc", "fullDate": "2026-12-05", "type": "ski", "icon": "⛷️", "title": "Ski alpin : Ouverture Verbier (46.4 km)", "detail": "Journée complète en station • Cross-training quadriceps", "badge": "Validé ✓", "volume": "46.4 km ski", "cues": "Force excentrique & plaisir"},
                {"dayName": "Dimanche", "date": "6 Déc", "fullDate": "2026-12-06", "type": "rest", "icon": "🧘", "title": "Repos complet post-Verbier", "detail": "Récupération musculaire & révisions EPFL", "badge": "Repos", "volume": "Repos", "cues": "Sommeil & hydratation"},
            ],
        },
        7: {
            "code": "S-19",
            "badge": "Semaine S-19 • Examens EPFL, Montagne & Tempo",
            "short_sub": "Semaine S-19 • 3 Sports & Tempo",
            "title": "Semaine S-19 (7 Déc - 13 Déc 2026) : Pyramide Natation, 1h CàP, Venge +740m D+ & Tempo Progressif",
            "desc": "Gestion parfaite autour de l'examen de prog : 2 séances piscine (3 800 m), 1h CàP Z2, +740m D+ vélo et rappel de vitesse dimanche.",
            "days": [
                {"dayName": "Lundi", "date": "7 Déc", "fullDate": "2026-12-07", "type": "swim", "icon": "🏊‍♂️", "title": "Natation : 2 000 m Pyramide (25m)", "detail": "Pyramide 100-200-300-300-200-100 alternée PB/Nage • SWOLF 53 • 15.7 coups/25m", "badge": "Validé ✓", "volume": "2 000 m", "cues": "Negative split & flottaison sans PB", "warmup": "300 m souple (200 crawl + 100 dos)", "mainSet": "6x50m éducatifs + Pyramide 1200m alternée PB/Nage complète", "cooldown": "200 m souple crawl/dos"},
                {"dayName": "Mardi", "date": "8 Déc", "fullDate": "2026-12-08", "type": "run", "icon": "🏃‍♂️", "title": "Course à pied : 1h01 Endurance Z2 (11.0 km)", "detail": "10.99 km @ 5'33/km • FC moy 153 bpm (Z2) + tour de stade rapide (184 bpm)", "badge": "Validé ✓", "volume": "11.0 km (1h01)", "cues": "Zone 2 maîtrisée + rappel de vitesse final", "warmup": "10 min mise en route Z1", "mainSet": "45 min endurance Z2 (143-155 bpm) + 400m rapide sur piste", "cooldown": "5 min retour au calme"},
                {"dayName": "Mercredi", "date": "9 Déc", "fullDate": "2026-12-09", "type": "rest", "icon": "🎓", "title": "Révisions Examen Prog EPFL & Repos", "detail": "Journée focus révisions avant l'examen de programmation • Sommeil 8h46 (score 94)", "badge": "Focus EPFL", "volume": "Repos", "cues": "Sommeil optimal & fraîcheur cognitive"},
                {"dayName": "Jeudi", "date": "10 Déc", "fullDate": "2026-12-10", "type": "swim", "icon": "🏊‍♂️", "title": "Natation Post-Exam : 1 800 m", "detail": "Décompression aquatique après l'examen de prog • 51 min • FC moy 116 bpm", "badge": "Validé ✓", "volume": "1 800 m", "cues": "Relâchement nerveux & glisse Z1-Z2", "warmup": "300 m souple", "mainSet": "5 x 200 m alternés PB / Nage complète + éducatifs", "cooldown": "200 m dos & crawl lent"},
                {"dayName": "Vendredi", "date": "11 Déc", "fullDate": "2026-12-11", "type": "rest", "icon": "🧘", "title": "Repos complet & Recharge 100/100", "detail": "Assimilation complète (Préparation remontée à 100/100, 0h récup) avant le week-end", "badge": "Repos", "volume": "Repos", "cues": "Recharge glycogène & sommeil"},
                {"dayName": "Samedi", "date": "12 Déc", "fullDate": "2026-12-12", "type": "bike", "icon": "🚴‍♂️", "title": "Venge Montagne : 52.6 km (+740 m D+)", "detail": "2h22 @ 22.1 km/h • Montée continue 20 min jusqu'à 797 m • TE 4.6 (VO2Max) • Charge 279", "badge": "Validé ✓", "volume": "52.6 km (+740m)", "cues": "Force spécifique bosses Cannes & prudence descentes hivernales", "warmup": "15 min plat bord du lac", "mainSet": "Ascensions Lavaux/vignobles (+740 m D+) + 20 km retour plat roulant", "cooldown": "10 min vélocité souple"},
                {"dayName": "Dimanche", "date": "13 Déc", "fullDate": "2026-12-13", "type": "run", "icon": "🏃‍♂️", "title": "Course à pied : Progressif 20min (4:30 -> 3:55)", "detail": "Synchronisée Garmin Instinct 2 ✓ • 12m échauff. + 10m @ 4:25-4:30 + 6m @ 4:10-4:15 + 4m @ 3:55-4:00 + 8m calme", "badge": "Sync Garmin ✓", "volume": "40 min (~8.5 km)", "cues": "Cadence vive 170+ spm • Progression contrôlée sur le plat de Saint-Sulpice • Adapter si jambes trop lourdes du vélo", "warmup": "12 min progressif (117-155 bpm) + 3 x 15 s accélérations", "mainSet": "20 min continu progressif : 10 min @ 4:25-4:30/km -> 6 min @ 4:10-4:15/km -> 4 min @ 3:55-4:00/km", "cooldown": "8 min trot très souple Z1 (< 142 bpm)"},
            ],
        },
    }


def _generate_future_week(week_num: int) -> dict:
    """Génère dynamiquement les semaines 8 à 26 (S-18 à S-0) avec périodisation jusqu'à Cannes L."""
    code = get_countdown_code(week_num)
    mon = START_MONDAY + timedelta(days=(week_num - 1) * 7)
    sun = mon + timedelta(days=6)
    span_str = f"{fmt_short_date(mon)} - {fmt_short_date(sun)} {sun.year}"

    # Périodisation intelligente vers le 25 avril 2027
    if week_num == 26:
        phase = "Semaine de Course • Cannes L"
        title = f"Semaine {code} ({span_str}) : CANNES INTERNATIONAL TRIATHLON L (Race Week !)"
        desc = "Affûtage final, voyage vers Cannes, dépôt vélo samedi et grand départ dimanche 25 avril (2 km / 90 km / 21 km)."
        plan_tpl = [
            ("swim", "🏊‍♂️", "Natation déblocage : 1 200 m souple", "300m échauff. + 4x100m allure course R25s + 500m souple", "Déblocage", "1 200 m", "Sensations d'eau & relâchement total", "300 m souple", "4 x 100 m allure Cannes + glisse souple", "300 m dos/crawl lent"),
            ("run", "🏃‍♂️", "CàP activation : 25 min Z1-Z2 + 4 lignes droites", "Footing ultra léger + 4 x 15 s à allure semi pour garder le rebond", "Activation", "25 min", "Foulée aérienne, zéro fatigue", "10 min Z1", "10 min Z2 + 4 x 15 s dynamiques", "5 min marche/trot"),
            ("bike", "🚴‍♂️", "Vélo check-up mécanique : 35 min souple", "Vérification transmission/freins Venge + 3 x 1 min allure course sur les prolongateurs", "Check Venge", "35 min", "Matériel 100% validé", "10 min Z1", "15 min Z2 + 3 x 1 min prolongateurs", "10 min souple"),
            ("rest", "🧘", "Repos & Voyage / Arrivée Cannes", "Hydratation électrolytes, sommeil, zéro marche inutile", "Repos / Voyage", "Repos", "Économie d'énergie & hydratation", "", "", ""),
            ("swim", "🏊‍♂️", "Reconnaissance Mer Méditerranée : 15 min combi", "Test combinaison néoprène + repérage bouées et sortie à l'australienne", "Reco Mer", "600 m", "Repères visuels & aisance néoprène", "5 min mise à l'eau", "2 x 2 min allure départ + repérage arches", "5 min souple"),
            ("bike", "🎒", "Activation 15 min + Check-in Parc à Vélos T1/T2", "Dépôt du Venge et des sacs de transition sur la Croisette • Dîner glucidique tôt", "Check-in T1/T2", "15 min", "Logistique T1/T2 & calme mental", "", "", ""),
            ("triathlon", "trophy", "JOUR J : CANNES INTERNATIONAL TRIATHLON L", "2 000 m Méditerranée + 90 km Arrière-Pays Cannois D+ + 21 km Croisette", "JOUR J • COURSE", "2k / 90k / 21k", "Gestion Z2/Z3 vélo, nutrition 70g glucides/h dès T1, plaisir maximal sur la Croisette !", "Échauffement sec + mise à l'eau", "Natation régulière -> Vélo gestion bosses -> Semi-marathon en negative split", "Finish Line Croisette"),
        ]
    elif week_num >= 23:  # S-3, S-2, S-1 : Tapering
        taper_idx = week_num - 22  # 1, 2, 3
        pct = ["-20%", "-35%", "-50%"][taper_idx - 1]
        swim_v = ["2 000 m", "1 800 m", "1 500 m"][taper_idx - 1]
        bike_v = ["2h15 (~65 km)", "1h45 (~50 km)", "1h15 (~35 km)"][taper_idx - 1]
        run_v = ["45 min Tempo", "40 min Rappel", "30 min Tonique"][taper_idx - 1]
        phase = f"Affûtage Cannes ({pct})"
        title = f"Semaine {code} ({span_str}) : Affûtage Pré-Compétition ({pct} volume)"
        desc = "Baisse progressive du volume pour surcompenser tout en conservant des rappels courts à allure course Cannes."
        plan_tpl = [
            ("swim", "🏊‍♂️", f"Natation allure course : {swim_v}", "Travail d'allure spécifique eau libre + visée (sighting) tous les 6-8 coups", "Affûtage Nat", swim_v, "Sighting eau libre & glisse économe", "300 m souple", "Séries 200m allure Cannes R20s", "200 m souple"),
            ("rest", "🧘", "Repos & Assimilation (Surcompensation)", "Sommeil 8h+, mobilité hanches/épaules, recharge glycogène", "Repos", "Repos", "Fraîcheur neuromusculaire", "", "", ""),
            ("run", "🏃‍♂️", f"Course à pied : {run_v} (Allure Semi Tri)", "Échauffement 12m + blocs courts à allure semi Cannes (4'15-4'25/km) sans forcer", "Rappel Allure", run_v, "Cadence 172+ spm, aisance totale", "12 min Z1-Z2", "3 x 5 min allure semi Cannes (R90s trot)", "8 min Z1"),
            ("rest", "🎓", "Repos & Préparation Logistique Cannes", "Vérification checklist matériel & nutrition course", "Repos", "Repos", "Zéro dette de sommeil", "", "", ""),
            ("swim", "🏊‍♂️", "Natation souplesse : 1 500 m", "Nage fluide Z2 + départs dynamiques sur 25 m", "Fluidité", "1 500 m", "Amplitude & économie de bras", "300 m souple", "4 x 200 m Z2 fluide + 4 x 25 m départ eau libre", "200 m dos"),
            ("bike", "🚴‍♂️", f"Sortie Venge + Brick T2 court : {bike_v}", "Vélo vallonné fluide + passages prolongateurs + 15 min CàP souple T2", "Brick Affûtage", bike_v, "Transitions fluides & nutrition testée", "15 min Z1-Z2", "Vélo Z2 + 2x8 min allure Cannes + T2 15 min CàP", "5 min marche"),
            ("rest", "🧘", "Repos complet & Récupération", "Jambes légères, hydratation", "Repos", "Repos", "Surcompensation active", "", "", ""),
        ]
    elif week_num <= 12:  # S-18 à S-14 : Hiver & Examens EPFL (Déc - Mi-Jan)
        is_assim = (week_num == 11)
        swim_d = "1 800 m" if is_assim else "2 000 m"
        bike_d = "1h00 HT / Vélo souple" if is_assim else "1h30–2h15 Vélo (si sec) ou 1h HT / Ski"
        phase = "Cycle Hiver & Partiels EPFL"
        title = f"Semaine {code} ({span_str}) : Entretien Aérobie, Vitesse CàP & Priorité Examens EPFL"
        desc = "Zéro pression météo : 2x piscine au chaud, 2x CàP (1 séance rythmée vitesse/seuil + 1 endurance) et vélo/ski selon conditions."
        plan_tpl = [
            ("swim", "🏊‍♂️", f"Natation : {swim_d} (Technique & Continuité)", "300m échauff. + éducatifs flottaison + blocs 200-400m alternés PB/Nage complète", "Piscine", swim_d, "Regard 90° au fond, ~15 coups/25m", "300 m crawl/dos", "4x50m éducatifs + 4x250m (alternance PB / Nage complète, R20s)", "200 m souple"),
            ("rest", "🎓", "Révisions EPFL & Repos actif", "Priorité examens/cours EPFL • 10 min mobilité & gainage en soirée", "Focus EPFL", "Repos", "Sommeil > 8h & fraîcheur mentale", "", "", ""),
            ("run", "🏃‍♂️", "CàP Rythmée : Seuil / Fartlek Vitesse (45 min)", "12m échauff. + séance vitesse (ex: 4x4 min @ 4:00-4:10/km ou 10x1'/1' @ 3:50/km) + 8m calme", "Qualité CàP", "45 min (~8.5 km)", "Cadence 172+ spm, rebond dynamique sur le plat", "12 min Z1-Z2 + 3 lignes droites", "Bloc Seuil / Tempo dynamique Z4 (171-180 bpm)", "8 min Z1"),
            ("rest", "🎓", "Révisions EPFL & Récupération", "Journée 100% études, assimilation de la séance qualité", "Focus EPFL", "Repos", "Hydratation & sommeil", "", "", ""),
            ("swim", "🏊‍♂️", "Natation : 1 800 m (Amplitude & Tempo fluide)", "300m échauff. + 6x200m réguliers Z2/Z3 (R20s) + 300m souple", "Piscine", "1 800 m", "Fin de poussée jusqu'à la cuisse, SWOLF maîtrisé", "300 m souple", "6 x 200 m crawl régulier Z2 (R20s)", "300 m dos/crawl"),
            ("bike", "🚴‍♂️", f"Vélo Hiver / Cross-Training : {bike_d}", "Sortie Venge aux heures chaudes si route sèche, sinon Home-Trainer Z2/Force ou journée Ski", "Adaptable Météo", bike_d, "Zéro risque verglas/pluie • Travail prolongateurs si plat sec", "15 min progressif", "Endurance Z2 + bosses au train (75-80 rpm)", "10 min souple"),
            ("run", "🏃‍♂️", "CàP Endurance Z2 + Lignes droites (50–60 min)", "Footing Z2 (145-156 bpm) + 5 x 15 s accélérations fluides en fin de sortie", "Endurance + Rebond", "50–60 min (~10 km)", "Économie de course & plaisir aérobie", "10 min Z1", "35-45 min Z2 + 5 x 15 s lignes droites", "5 min trot doux"),
        ]
    elif week_num <= 17:  # S-13 à S-9 : Développement Aérobie & Force Vélo (Fin Jan - Fév)
        is_assim = (week_num == 15)
        bike_km = "50 km (1h45)" if is_assim else f"{60 + (week_num - 13) * 5} km (2h15–2h45)"
        run_long = "11 km (1h00)" if is_assim else f"{12 + (week_num - 13)} km (1h05–1h20)"
        phase = "Cycle Développement & Force"
        title = f"Semaine {code} ({span_str}) : Montée en Charge Vélo, Seuil CàP & Volume Natation"
        desc = "Construction du moteur spécifique 90 km vélo + semi-marathon avec 2 séances CàP et allongement progressif des sorties."
        plan_tpl = [
            ("swim", "🏊‍♂️", "Natation Endurance : 2 200 m", "300m échauff. + 4x100m éducatifs + 3x400m crawl complet Z2 (R25s) + 300m PB", "Endurance Nat", "2 200 m", "Tenue de ligne sans Pull-Buoy sur 400 m", "300 m souple", "4x100m éducatifs + 3x400m crawl régulier + 300m PB", "200 m souple"),
            ("run", "🏃‍♂️", "CàP Qualité : Tempo & Seuil (50 min)", "15m échauff. + 3 x 7 min @ 4:00-4:10/km (R2m trot) + 8m retour au calme", "Seuil Z4", "50 min (~10 km)", "Maintien cadence 175 spm au seuil lactique", "15 min Z1-Z2 + gammes", "3 x 7 min Seuil Z4 (4:00-4:10/km, R2m)", "8 min Z1"),
            ("rest", "🎓", "Repos & Cours EPFL", "Assimilation neuromusculaire & sommeil réparateur", "Repos", "Repos", "Récupération active", "", "", ""),
            ("swim", "🏊‍♂️", "Natation Vitesse & Seuil : 2 000 m", "300m échauff. + 10x100m départ glissé Z3 (R15s) + 500m PB souple + 200m dos", "Rythme Nat", "2 000 m", "Appuis solides sans dégrader le SWOLF", "300 m souple", "10 x 100 m soutenus R15s + 500 m PB", "200 m dos"),
            ("rest", "🧘", "Repos pré-week-end", "Mobilité hanches/psoas (position aéro Venge) & hydratation", "Repos", "Repos", "Souplesse psoas/nuque pour prolongateurs", "", "", ""),
            ("bike", "🚴‍♂️", f"Sortie Venge Vallonnée + Aéro : {bike_km}", "Lavaux / La Côte (D+ 500-800 m) + blocs de 15 min sur prolongateurs sur le plat", "Vélo Force/Aéro", bike_km, "Nutrition 60g glucides/h + confort prolongateurs", "15 min Z1-Z2", "Endurance Z2 + côtes en force (75 rpm) + plat aéro", "15 min souple"),
            ("run", "🏃‍♂️", f"Sortie Longue CàP Aérobie : {run_long}", "Endurance Z2 progressive avec les 15 dernières minutes à allure semi Triathlon (~4:25/km)", "Sortie Longue", run_long, "Résistance musculaire & finish tonique", "10 min Z1", "Endurance Z2 + 15 min finish allure semi (Z3)", "5 min marche/trot"),
        ]
    else:  # S-8 à S-4 (weeks 18..22) : Spécifique Cannes L (Mars)
        is_assim = (week_num == 20)
        bike_spec = "65 km souple (+600m D+)" if is_assim else f"{80 + (week_num - 18) * 6} km Spécifique Cannes (+1000–1300m D+)"
        brick_run = "15 min T2 souple" if is_assim else "25–30 min T2 @ allure semi (4:20-4:30/km)"
        run_long = "13 km Z2" if is_assim else f"{15 + (week_num - 18)} km (dont bloc allure semi)"
        phase = "Assimilation Spécifique" if is_assim else "Spécifique Cannes L (90k D+ & Brick)"
        title = f"Semaine {code} ({span_str}) : {'Semaine d Assimilation (-20%)' if is_assim else 'Préparation Spécifique Cannes L (D+, Nutrition & Bricks T2)'}"
        desc = "Simulation réelle des exigences de Cannes : 2 000 m continus, vélo 80-100 km à fort D+ suivi d'une course T2 allure course."
        plan_tpl = [
            ("swim", "🏊‍♂️", "Natation Spécifique 2 000 m Continu / Séries Longues", "Échauff. 300m + bloc continu 1 500 m à 1 900 m allure Cannes + sighting + 200m calme", "Spé 2 000 m", "2 200–2 400 m", "Régularité métronome & sighting eau libre", "300 m souple", "1 500 à 1 900 m continu allure Triathlon L", "200 m dos souple"),
            ("run", "🏃‍♂️", "CàP Allure Semi Triathlon : 55 min", "15m échauff. + 2 x 15 min @ 4:10-4:20/km (Z3+/Z4-, R2m30) + 8m calme", "Allure Cannes", "55 min (~11.5 km)", "Économie à allure semi-marathon sec", "15 min Z1-Z2", "2 x 15 min @ 4:10-4:20/km (R2m30 trot)", "8 min Z1"),
            ("rest", "🎓", "Repos & Assimilation", "Sommeil 8h+, récupération active", "Repos", "Repos", "Assimilation", "", "", ""),
            ("swim", "🏊‍♂️", "Natation Vitesse & Départs : 2 000 m", "300m échauff. + 4x50m départ rapide eau libre + 4x300m Z2/Z3 (R20s) + 200m souple", "Rythme Eau Libre", "2 000 m", "Placement rapide sur les 100 premiers mètres puis calme Z2", "300 m souple", "4x50m départ rapide + 4x300m tempo fluide", "200 m souple"),
            ("rest", "🧘", "Repos pré-Brick Spécifique", "Préparation nutrition course (bidons + gels 70g/h) & sommeil", "Repos", "Repos", "Recharge glycogène pré-sortie longue", "", "", ""),
            ("bike", "🚴‍♂️", f"Grand Brick Cannes : {bike_spec} + {brick_run}", "Simulation course sur le Venge (cols au train Z2/Z3 + plat sur prolongateurs) + T2 immédiate CàP", "Grand Brick L", f"{bike_spec.split(' ')[0]}k + T2", "Gestion stricte effort dans les bosses (< 168 bpm) + nutrition 70g/h", "15 min vélo Z1-Z2", f"{bike_spec} + Transition T2 < 3 min + {brick_run}", "5 min marche & hydratation"),
            ("run", "🏃‍♂️", f"Endurance CàP sur pré-fatigue : {run_long}", "Footing Z2 souple pour habituer les fibres à courir le lendemain d'une grosse charge", "Endurance L", run_long, "Foulée économique, cardio strict Z2 (< 156 bpm)", "10 min Z1", "Endurance fondamentale Z2 fluide", "5 min retour au calme"),
        ]

    days = []
    for offset, tpl in enumerate(plan_tpl):
        d_cur = mon + timedelta(days=offset)
        w_type, icon, d_title, detail, badge, vol, cues, wu, ms, cd = tpl
        day_dict = {
            "dayName": DAY_NAMES_FR[offset],
            "date": fmt_short_date(d_cur),
            "fullDate": d_cur.isoformat(),
            "type": w_type,
            "icon": icon,
            "title": d_title,
            "detail": detail,
            "badge": badge,
            "volume": vol,
            "cues": cues,
        }
        if wu:
            day_dict["warmup"] = wu
        if ms:
            day_dict["mainSet"] = ms
        if cd:
            day_dict["cooldown"] = cd
        days.append(day_dict)

    return {
        "code": code,
        "badge": f"Semaine {code} • {phase}",
        "short_sub": f"Semaine {code} • {phase}",
        "title": title,
        "desc": desc,
        "days": days,
    }


def build_all_weeks(scheduled_workouts: dict = None) -> dict:
    """Retourne le dictionnaire complet {1..26} fusionné avec les éventuels entraînements Garmin planifiés."""
    weeks = _build_historical_and_current_weeks()
    for w_num in range(8, TOTAL_WEEKS + 1):
        weeks[w_num] = _generate_future_week(w_num)

    # Superposition automatique des séances planifiées dans Garmin Connect Calendar
    if scheduled_workouts and isinstance(scheduled_workouts, dict):
        sport_meta = {
            "running": ("run", "🏃‍♂️"),
            "cycling": ("bike", "🚴‍♂️"),
            "swimming": ("swim", "🏊‍♂️"),
            "lap_swimming": ("swim", "🏊‍♂️"),
        }
        for w_data in weeks.values():
            for d in w_data.get("days", []):
                f_date = d.get("fullDate")
                sched_list = scheduled_workouts.get(f_date)
                if sched_list and isinstance(sched_list, list) and len(sched_list) > 0:
                    sw = sched_list[0]
                    sp_key = str(sw.get("sport", "")).lower()
                    mapped_type, mapped_icon = sport_meta.get(sp_key, (d.get("type", "run"), d.get("icon", "⌚")))
                    sw_title = sw.get("title", "")
                    if sw_title and sw_title.lower() not in d.get("title", "").lower():
                        d["type"] = mapped_type
                        d["icon"] = mapped_icon
                        d["title"] = sw_title
                        d["detail"] = f"Synchronisée depuis ton calendrier Garmin Connect (ID {sw.get('workoutId', '')}) • Prête sur ta montre."
                    d["badge"] = "Sync Garmin ✓"
                    d["garminWorkoutId"] = sw.get("workoutId")

    return weeks
