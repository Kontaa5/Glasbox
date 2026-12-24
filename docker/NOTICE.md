# Drittsoftware in diesem Ordner

`seccomp-default.json` ist das Standard-seccomp-Profil von Docker/Moby (<https://github.com/moby/profiles>),
Copyright Docker, Inc. und Moby-Mitwirkende, Lizenz: Apache License 2.0 ([LICENSE-moby.txt](LICENSE-moby.txt)).

`seccomp-brave.json` ist eine **geänderte** Fassung davon, erzeugt mit `make-seccomp.py`: zusätzlich erlaubt sind
`clone`, `unshare` und `chroot` (für Braves Namespace-Sandbox). Sie steht ebenfalls unter der Apache License 2.0.

This product includes software developed at Docker, Inc. (https://www.docker.com).
