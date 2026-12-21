port module Main exposing (Example, Model, Msg, Status, main)

import Browser
import Html exposing (Html, button, div, h2, node, p, pre, section, span, text, textarea)
import Html.Attributes exposing (attribute, class, disabled, hidden, id, maxlength, readonly, rows, spellcheck, value)
import Html.Events exposing (onClick, onInput)
import Json.Decode as D
import Json.Encode as Encode
import LineEditor
import Session exposing (Build(..))


port readFile : Int -> Cmd msg


port launch : { id : Int, source : Maybe String, args : List String, stdin : String } -> Cmd msg


port cancel : Int -> Cmd msg


port incoming : (D.Value -> msg) -> Sub msg


type alias Example =
    { source : String, transcript : String }


type Status
    = Ready
    | Running Build
    | Completed Build String
    | Failed String
    | Stopped
    | Reading


type alias Model =
    { example : Example, source : String, arguments : String, stdin : String, status : Status, cached : Maybe String, serial : Int, terminal : Bool, editor : LineEditor.Editor, invalid : Bool, columns : Int }


type Msg
    = Edit String
    | Arguments String
    | Stdin String
    | OpenFile Int
    | Keys String
    | Paste String
    | Columns Int
    | Unavailable
    | Run
    | Reset
    | Stop
    | Reply D.Value


main : Program D.Value Model Msg
main =
    Browser.element
        { init = init
        , update = update
        , subscriptions = always (incoming Reply)
        , view = view
        }


init : D.Value -> ( Model, Cmd Msg )
init flags =
    case D.decodeValue (D.map2 Example (D.field "source" D.string) (D.field "transcript" D.string)) flags of
        Ok example ->
            ( Model example example.source "" "" Ready Nothing 0 True emptyEditor False 36, Cmd.none )

        Err problem ->
            ( Model (Example "" "") "" "" "" (Failed (D.errorToString problem)) Nothing 0 False emptyEditor False 36, Cmd.none )


emptyEditor : LineEditor.Editor
emptyEditor =
    LineEditor.init { limit = 64, historyLimit = 10 }


submit : String -> ( Model, Cmd Msg ) -> ( Model, Cmd Msg )
submit line ( model, commands ) =
    let
        ( next, command ) =
            case line of
                "run" ->
                    update Run model

                "reset" ->
                    update Reset model

                _ ->
                    ( { model | invalid = True }, Cmd.none )
    in
    ( next, Cmd.batch [ commands, command ] )


update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        Columns count ->
            ( { model | columns = max 1 count }, Cmd.none )

        Paste raw ->
            ( { model | editor = LineEditor.paste raw model.editor }, Cmd.none )

        Keys chunk ->
            let
                ( editor, lines ) =
                    LineEditor.feed chunk model.editor
            in
            List.foldl submit ( { model | editor = editor }, Cmd.none ) lines

        Unavailable ->
            ( { model | terminal = False }, Cmd.none )

        OpenFile size ->
            if size > 8192 then
                ( { model | status = Failed "Choose a Zig file of at most 8192 bytes." }, Cmd.none )

            else
                ( { model | serial = model.serial + 1, status = Reading }, readFile (model.serial + 1) )

        Stdin raw ->
            ( { model | stdin = raw, status = Ready }, Cmd.none )

        Arguments raw ->
            ( { model | arguments = raw, status = Ready }, Cmd.none )

        Edit source ->
            ( { model | source = source, status = Ready }, Cmd.none )

        Stop ->
            ( { model | status = Stopped }, cancel model.serial )

        Reset ->
            ( { model | source = model.example.source, arguments = "", stdin = "", status = Ready, cached = Nothing, invalid = False }, cancel model.serial )

        Run ->
            case model.status of
                Running _ ->
                    ( model, Cmd.none )

                Reading ->
                    ( model, Cmd.none )

                _ ->
                    let
                        build : Build
                        build =
                            Session.start model.source model.cached

                        serial : Int
                        serial =
                            model.serial + 1
                    in
                    ( { model | serial = serial, status = Running build, invalid = False }
                    , launch { id = serial, source = Session.input build, stdin = model.stdin, args = String.lines model.arguments |> List.filter (not << String.isEmpty) }
                    )

        Reply raw ->
            case ( model.status, Session.reply model.serial raw ) of
                ( Reading, Just (Ok source) ) ->
                    ( { model | source = source, status = Ready }, Cmd.none )

                ( Reading, Just (Err problem) ) ->
                    ( { model | status = Failed problem }, Cmd.none )

                ( Running build, Just (Ok output) ) ->
                    ( { model | status = Completed build output, cached = Just model.source }, Cmd.none )

                ( Running _, Just (Err problem) ) ->
                    ( { model | status = Failed problem }, Cmd.none )

                _ ->
                    ( model, Cmd.none )


view : Model -> Html Msg
view model =
    let
        ( status, result, busy ) =
            case model.status of
                Stopped ->
                    ( "Stopped", "", False )

                Reading ->
                    ( "Reading…", "", True )

                Ready ->
                    ( "Example", "", False )

                Running build ->
                    ( if build == Cached then
                        "Running…"

                      else
                        "Compiling…"
                    , ""
                    , True
                    )

                Failed reason ->
                    ( "Error", reason, False )

                Completed build output ->
                    ( label build, output, False )

        transcript : String
        transcript =
            case model.status of
                Reading ->
                    "Reading source…"

                Ready ->
                    model.example.transcript

                Stopped ->
                    "Stopped"

                _ ->
                    "$ ./tiles\n" ++ result

        exit : String
        exit =
            case model.status of
                Completed _ _ ->
                    "Exit 0"

                _ ->
                    ""
    in
    div [ id "demo" ]
        [ section []
            [ div [ class "row" ] [ h2 [] [ text "01 / tiles" ], span [ class "tag" ] [ text "Zig 0.16.0" ] ]
            , Html.input [ id "open-source", Html.Attributes.type_ "file", attribute "accept" ".zig,text/plain", attribute "aria-label" "Open local Zig source", disabled busy, Html.Events.on "change" (D.map OpenFile (D.at [ "target", "files", "0", "size" ] D.int)) ] []
            , textarea [ id "source", maxlength 8192, attribute "aria-label" "Zig source", rows 8, spellcheck False, value model.source, readonly busy, onInput Edit ] []
            , div [ class "row controls" ] [ button [ id "run", disabled busy, onClick Run ] [ text "▶ Run script" ], button [ id "stop", hidden (not busy), onClick Stop ] [ text "Stop" ], button [ id "reset", onClick Reset ] [ text "Reset" ] ]
            , Html.label [ Html.Attributes.for "args", class "fine" ] [ text "Script arguments · one per line" ]
            , textarea [ id "args", maxlength 1024, rows 2, spellcheck False, value model.arguments, readonly busy, onInput Arguments ] []
            , Html.label [ Html.Attributes.for "stdin", class "fine" ] [ text "Standard input" ]
            , textarea [ id "stdin", maxlength 8192, rows 2, spellcheck False, value model.stdin, readonly busy, onInput Stdin ] []
            ]
        , section []
            [ div [ class "row" ]
                [ h2 [] [ text "02 / Terminal" ], node "output" [ id "status" ] [ text status ], span [ id "exit", class "tag" ] [ text exit ] ]
            , if model.terminal then
                node "jump-terminal"
                    [ Html.Events.on "unavailable" (D.succeed Unavailable)
                    , id "tty"
                    , Html.Attributes.property "screen" (screen model transcript)
                    , Html.Events.on "columns" (D.map Columns (D.field "detail" D.int))
                    , Html.Events.on "keys" (D.map Keys (D.field "detail" D.string))
                    , Html.Events.on "insert" (D.map Paste (D.field "detail" D.string))
                    ]
                    []

              else
                text ""
            , pre [ id "result", Html.Attributes.classList [ ( "sr", model.terminal ) ], attribute "aria-live" "polite" ]
                [ text
                    (if model.terminal then
                        result

                     else
                        transcript
                    )
                ]
            , p [ class "fine" ] [ text "Run twice to see the cache hit. Edit the width and run again to rebuild." ]
            , p [ id "hint" ]
                [ text
                    (if model.terminal then
                        "At the prompt, type run or reset and press Enter."

                     else
                        "Terminal unavailable. Using plain text."
                    )
                ]
            , p [ class "fine" ] [ text "Real Zig → WebAssembly. Single-file cache simulation. Local to this tab, with a 20-second limit." ]
            ]
        ]


screen : Model -> String -> Encode.Value
screen model transcript =
    let
        prompt : String
        prompt =
            "> "

        prefix : Int
        prefix =
            String.length prompt

        line : { text : String, cursor : Int }
        line =
            LineEditor.snapshot model.editor

        point : { row : Int, column : Int }
        point =
            LineEditor.position { columns = model.columns, prefix = prefix } model.editor
    in
    Encode.object
        [ ( "transcript"
          , Encode.string
                (if model.invalid then
                    "Type run or reset."

                 else
                    transcript
                )
          )
        , ( "prompt", Encode.string prompt )
        , ( "line", Encode.string line.text )
        , ( "up", Encode.int ((prefix + String.length line.text) // model.columns - point.row) )
        , ( "column", Encode.int point.column )
        ]


label : Build -> String
label build =
    case build of
        FirstBuild _ ->
            "First build"

        Rebuild _ ->
            "Rebuild"

        Cached ->
            "Cached"
